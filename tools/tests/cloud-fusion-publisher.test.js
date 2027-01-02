const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');
const { AsyncLocalStorage } = require('node:async_hooks');
const crypto = require('node:crypto');
const path = require('node:path');
const streamPromises = require('node:stream/promises');
const buffer = require('node:buffer');

const publisherModule = import('../../SubStore/scripts/cloud-fusion-publisher.mjs');
const patcherModule = import('../../SubStore/scripts/patch-cloud-fusion-worker.mjs');
const pairKey = 'static:fusion:verified-pair:v1';
const gistId = 'e'.repeat(32);
const gist = `https://gist.githubusercontent.com/fixture-owner/${gistId}/raw/Fusion`;
const controlToken = 'a'.repeat(64);

function wrapped(config) {
  return JSON.stringify({ 'sub-store': JSON.stringify(config) });
}

function config(subs, subscriptions = subs.map(sub => sub.name)) {
  return { collections: [{ name: '融合机场', subscriptions, process: [] }], subs,
    settings: {}, files: [], modules: [], artifacts: [{ name: 'Fusion', sync: true }, { name: 'Independent', sync: true }] };
}

function proxy(name, index) {
  return { name, type: 'ss', server: `edge${index}.example`, port: 443, cipher: 'aes-128-gcm', password: 'fixture-only' };
}

function content(labels, count = 150) {
  const proxies = Array.from({ length: count }, (_, index) => proxy(`${labels[index % labels.length]}-node${index}`, index));
  return `proxies:\n${proxies.map(entry => '- ' + JSON.stringify(entry)).join('\n')}\n`;
}

function parseFixture(value) {
  return { proxies: value.trimEnd().split('\n').slice(1).map(line => JSON.parse(line.slice(2))) };
}

function multipartModules(form, context) {
  const cache = new Map();
  const load = (specifier, referrer) => {
    const name = path.posix.normalize(path.posix.join(path.posix.dirname(referrer.identifier ?? 'index.js'), specifier));
    if (!cache.has(name)) cache.set(name, (async () => {
      const part = form.get(name);
      assert.ok(part, 'Unexpected fixture import ' + name);
      const options = { context, identifier: name };
      if (!name.endsWith('.wasm')) {
        return new vm.SourceTextModule(await part.text(), { ...options, importModuleDynamically: dynamic });
      }
      const wasm = await WebAssembly.compile(await part.arrayBuffer());
      return new vm.SyntheticModule(['default'], function () { this.setExport('default', wasm); }, options);
    })());
    return cache.get(name);
  };
  async function dynamic(specifier, referrer) {
    const dependency = await load(specifier, referrer);
    if (dependency.status === 'unlinked') await dependency.link(load);
    if (dependency.status === 'linked') await dependency.evaluate();
    return dependency;
  }
  return dynamic;
}

function fixture(labels = ['Alpha', 'Beta']) {
  let configuration = wrapped(config(labels.map(name => ({ name }))));
  let receipt;
  let latest = content(['Legacy']);
  let candidate = content(labels);
  let forceWrongRaw = false;
  let corruptOrigin = false;
  let redirectStage;
  let newTime = 100;
  let generations = [];
  const requests = [];
  const writes = [];
  const kv = new Map([[pairKey, JSON.stringify({ content: latest,
    contract: { schemaVersion: 1, minimumNodes: 150, requiredNamePrefixes: ['Legacy-'] } })]]);
  const env = {
    SUB_STORE_FUSION_PUBLISH_ENABLED: true, SUB_STORE_FUSION_GIST_TOKEN: 'fixture-token',
    SUB_STORE_DATA: {
      async get(key, type) { const value = kv.get(key); return type === 'json' && value ? JSON.parse(value) : value ?? null; },
      async put(key, value) { writes.push(key); kv.set(key, value); },
    },
  };
  const adapter = async (url, options) => {
    requests.push([url, options]);
    assert.equal(options.redirect, 'manual');
    if (redirectStage && (redirectStage === options.method || (redirectStage === 'raw' && url.startsWith('https://gist.githubusercontent.com/')))) {
      return Response.redirect('https://unapproved.invalid', 307);
    }
    if (url.startsWith('https://gist.githubusercontent.com/')) {
      assert.equal(options.headers.Authorization, undefined);
      return new Response(forceWrongRaw ? content(['Unexpected']) : latest);
    }
    assert.equal(url, `https://api.github.com/gists/${gistId}`);
    assert.equal(options.headers.Authorization, 'Bearer fixture-token');
    if (options.method === 'PATCH') {
      const payload = JSON.parse(options.body);
      assert.deepEqual(payload, { files: { Fusion: { content: candidate } } });
      latest = payload.files.Fusion.content;
      return new Response('{}');
    }
    const raw = new URL(gist);
    raw.pathname = raw.pathname.replace('/raw/', `/raw/${'b'.repeat(40)}/`);
    if (corruptOrigin) raw.hostname = 'unapproved.invalid';
    return Response.json({ id: gistId, files: {
      Fusion: { filename: 'Fusion', content: latest, truncated: false, raw_url: raw.href },
      Other: { filename: 'Other', content: 'its own content' },
    } });
  };
  return {
    env, kv, requests, writes,
    get receipt() { return receipt; },
    get configuration() { return configuration; },
    get generations() { return generations; },
    set configuration(value) { configuration = value; },
    set candidate(value) { candidate = value; },
    set forceWrongRaw(value) { forceWrongRaw = value; },
    set corruptOrigin(value) { corruptOrigin = value; },
    set redirectStage(value) { redirectStage = value; },
    set now(value) { newTime = value; },
    async execute(mode, override = {}) {
      const { runCloudFusionPublication } = await publisherModule;
      return await runCloudFusionPublication({
        env, mode, wrapped: configuration, receipt, parseYaml: parseFixture, gistRawUrl: gist,
        request: adapter, now: () => newTime,
        generate: async (stage, url) => {
          generations.push([stage, url]);
          return new Response(candidate, { headers: { 'Subscription-Userinfo': 'upload=0; download=0; total=9' } });
        },
        async save(next, nextReceipt) { configuration = next; receipt = nextReceipt; },
        ...override,
      });
    },
  };
}

test('publishes exact Gist file and atomic replica; membership change triggers validated refresh', async () => {
  const { readCloudFusionDownload } = await publisherModule;
  const f = fixture();
  const result = await f.execute('publish');
  assert.equal(result.status, 'published');
  assert.equal(result.nodes, 150);
  assert.equal(result.airports, 2);
  assert.deepEqual(f.writes, [pairKey]);
  assert.equal(f.requests.filter(([, options]) => options.method === 'PATCH').length, 1);
  assert.deepEqual(JSON.parse(f.kv.get(pairKey)).contract.requiredNamePrefixes, ['Alpha-', 'Beta-']);
  assert.deepEqual(JSON.parse(JSON.parse(f.configuration)['sub-store']).artifacts,
    [{ name: 'Fusion', sync: false }, { name: 'Independent', sync: true }]);
  assert.equal((await f.execute('scheduled')).status, 'current');
  assert.equal(f.generations.length, 1);
  const replacement = JSON.parse(JSON.parse(f.configuration)['sub-store']);
  replacement.collections[0].subscriptions = ['Alpha', 'Gamma'];
  replacement.subs.push({ name: 'Gamma' });
  f.configuration = wrapped(replacement);
  f.candidate = content(['Alpha', 'Gamma']);
  assert.equal((await f.execute('change')).status, 'published');
  assert.deepEqual(JSON.parse(f.kv.get(pairKey)).contract.requiredNamePrefixes, ['Alpha-', 'Gamma-']);
  const headers = { url: 'https://worker.example/download/collection/fusion/mihomo' };
  const download = await readCloudFusionDownload(new Request(headers.url), f.env, parseFixture);
  assert.equal(await download.text(), content(['Alpha', 'Gamma']));
  assert.equal(download.headers.get('X-SCKI-Source'), 'verified-pair');
  assert.equal(download.headers.get('subscription-userinfo'), 'upload=0; download=0; total=9');
  const head = await readCloudFusionDownload(new Request(headers.url, { method: 'HEAD' }), f.env, parseFixture);
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  f.now = 6 * 60 * 60 * 1000 + 100;
  assert.equal((await f.execute('scheduled')).status, 'published');
  assert.equal(f.generations.length, 3);
  assert.equal(f.requests.filter(([, options]) => options.method === 'PATCH').length, 2);
  assert.equal(f.writes.length, 2);
});

test('retains last pair when sources fail, output is partial, or readback is unconfirmed', async () => {
  const cases = [
    { replace: null, generate: async () => Response.json({ error: { code: 'INTERNAL_SERVER_ERROR',
      details: '组合订阅 fixture 的子订阅 Beta 发生错误 upstream https://private.invalid/?secret=hidden' } }, { status: 500 }),
    code: 'source_generation_failed', detail: { phase: 'native_generation', httpStatus: 500,
      nativeCode: 'INTERNAL_SERVER_ERROR', sourceIndices: [2], reason: 'member_failed' } },
    { replace: content(['Alpha']), code: 'invalid_candidate' },
    { replace: content(['Alpha', 'Beta'], 149), code: 'invalid_candidate' },
    { replace: content(['Alpha', 'Beta']).replace('Alpha-node0', 'Alpha-使用的设备过多'), code: 'invalid_candidate' },
    { replace: content(['Alpha', 'Beta']), corruptOrigin: true, code: 'gist_readback_failed', callsGist: true },
    { replace: content(['Alpha', 'Beta']), forceWrongRaw: true, code: 'gist_readback_failed', callsGist: true },
    { replace: content(['Alpha', 'Beta']), redirectStage: 'GET', code: 'gist_read_failed', callsGist: true },
    { replace: content(['Alpha', 'Beta']), redirectStage: 'PATCH', code: 'gist_write_unconfirmed', callsGist: true },
    { replace: content(['Alpha', 'Beta']), redirectStage: 'raw', code: 'gist_readback_failed', callsGist: true },
  ];
  for (const scenario of cases) {
    const f = fixture();
    const before = f.kv.get(pairKey);
    if (scenario.replace !== null) f.candidate = scenario.replace;
    if (scenario.corruptOrigin) f.corruptOrigin = true;
    if (scenario.forceWrongRaw) f.forceWrongRaw = true;
    if (scenario.redirectStage) f.redirectStage = scenario.redirectStage;
    const result = await f.execute('publish', scenario.generate ? { generate: scenario.generate } : {});
    assert.deepEqual(result, { status: 'retained', code: scenario.code, ...(scenario.detail && { detail: scenario.detail }) });
    assert.equal(f.kv.get(pairKey), before);
    assert.equal(f.writes.length, 0);
    assert.equal(f.receipt, undefined);
    if (!scenario.callsGist) assert.equal(f.requests.length, 0);
    assert.equal(f.requests.some(([url]) => url.includes('unapproved.invalid')), false);
  }
});

test('post-Gist write failures identify the stage and reconcile even with a fresh prior receipt', async () => {
  const { readCloudFusionDownload } = await publisherModule;
  for (const stage of ['replica', 'owner']) {
    const f = fixture();
    assert.equal((await f.execute('publish')).status, 'published');
    const prior = f.receipt;
    const old = content(['Alpha', 'Beta']);
    const candidate = old.replace('edge0.example', 'replacement.example');
    const put = f.env.SUB_STORE_DATA.put;
    const failure = async () => { throw Error('Synthetic storage failure'); };
    if (stage === 'replica') f.env.SUB_STORE_DATA.put = failure;
    f.candidate = candidate;
    let marked = false;
    const begin = async () => { marked = true; };
    const attempt = await f.execute('capture', { begin, ...(stage === 'owner' && { save: failure }) });
    assert.deepEqual(attempt, { status: 'retained', code: stage === 'replica' ? 'replica_write_unconfirmed' : 'owner_commit_unconfirmed' });
    assert.equal(marked, true);
    assert.equal(f.receipt, prior);
    const prevDownload = await readCloudFusionDownload(new Request('https://worker.example/download/fusion'), f.env, parseFixture);
    assert.equal(await prevDownload.text(), stage === 'replica' ? old : candidate);
    f.env.SUB_STORE_DATA.put = put;
    const retry = await f.execute('scheduled', { needsReconcile: marked });
    assert.equal(retry.status, 'published');
    assert.equal(f.receipt.revision, prior.revision);
    assert.notEqual(f.receipt.digest, prior.digest);
    assert.equal(f.requests.filter(([, options]) => options.method === 'PATCH').length, 2);
    assert.equal(f.writes.length, 2);
    const download = await readCloudFusionDownload(new Request('https://worker.example/download/fusion'), f.env, parseFixture);
    assert.equal(await download.text(), candidate);
  }
});

test('manual control requires a separate bearer and exact read-only/execute requests', async () => {
  const { routeCloudFusionRequest } = await publisherModule;
  const base = 'https://worker.example/api/cloud-fusion';
  const env = { SUB_STORE_FUSION_CONTROL_TOKEN: controlToken };
  const headers = { Authorization: 'Bearer ' + controlToken };
  const modes = [];
  const operate = async mode => { modes.push(mode); return { status: 'validated' }; };
  assert.equal(await routeCloudFusionRequest(new Request('https://worker.example/api/other'), env, operate), null);
  assert.equal((await routeCloudFusionRequest(new Request(base + '/publish', { method: 'POST' }), env, operate)).status, 401);
  assert.equal((await routeCloudFusionRequest(new Request(base + '/publish', { headers }), env, operate)).status, 405);
  assert.equal((await routeCloudFusionRequest(new Request(base + '/publish?url=outside', { method: 'POST', headers }), env, operate)).status, 400);
  assert.equal((await routeCloudFusionRequest(new Request(base + '/publish', { method: 'POST', headers, body: '{}' }), env, operate)).status, 400);
  assert.equal((await routeCloudFusionRequest(new Request(base + '/status', { headers }), env, operate)).status, 200);
  assert.equal((await routeCloudFusionRequest(new Request(base + '/preview', { method: 'POST', headers }), env, operate)).status, 200);
  const empty = new Request(base + '/publish', { method: 'POST', headers: { ...headers, 'Content-Length': '0' }, body: '' });
  assert.notEqual(empty.body, null);
  assert.equal((await routeCloudFusionRequest(empty, env, operate)).status, 200);
  assert.deepEqual(modes, ['status', 'preview', 'publish']);
  const f = fixture();
  f.env.SUB_STORE_FUSION_PUBLISH_ENABLED = false;
  assert.equal((await f.execute('publish')).status, 'disabled');
  assert.equal((await f.execute('preview')).status, 'validated');
  assert.equal(f.writes.length + f.requests.length, 0);
});

const offline = process.env.SCKI_TEST_WORKER_MULTIPART_DIR;
test('exact production Worker runs native generation and public GET without network', { skip: !offline }, async () => {
  assert.ok(vm.SourceTextModule, 'Run this fixture with --experimental-vm-modules');
  const publisher = await publisherModule;
  const { patchCloudFusionWorker, BASELINE_SHA256 } = await patcherModule;
  const { patchCloudCaptureWorker } = await import('../../SubStore/scripts/patch-cloud-capture-worker.mjs');
  const snapshots = await import('../../SubStore/scripts/source-snapshot.mjs');
  const { localSnapshotRevision, routeLocalSnapshotRequest, executeLocalSnapshotOperation } =
    await import('../../SubStore/scripts/local-snapshot.mjs');
  const [raw, type] = await Promise.all([readFile(join(offline, 'live.bin')), readFile(join(offline, 'live.type'), 'utf8')]);
  const form = await new Response(raw, { headers: { 'Content-Type': type.trim() } }).formData();
  const original = await form.get('index.js').text();
  assert.equal(crypto.createHash('sha256').update(original).digest('hex'), BASELINE_SHA256);
  assert.throws(() => patchCloudFusionWorker('changed'));
  const strip = source => source.replace(/^import .*;\n/gm, '').replace(/export\s*\{[\s\S]*?\};\s*$/, '');
  const patched = patchCloudCaptureWorker(patchCloudFusionWorker(original));
  assert.equal(patched.includes('syncLocalReplica'), false);
  const main = strip(await form.get('assets/main-Bb7k8xcj.js').text());
  const context = vm.createContext({
    EventEmitter, AsyncLocalStorage, DurableObject: class {}, Buffer$1: Buffer, Buffer, path, streamPromises, crypto: crypto.webcrypto,
    Request, Response, Headers, URL, URLSearchParams, TextEncoder, TextDecoder, AbortController, Blob, FormData,
    ReadableStream, WritableStream, TransformStream, WebAssembly, atob, btoa, structuredClone, setTimeout, clearTimeout,
    setInterval, clearInterval, console: { log() {}, warn() {}, error() {} },
    process: { env: {}, version: 'v22.0.0', argv: [], cwd: () => '/',
      getBuiltinModule: () => ({ nextTick: process.nextTick, exit() { throw Error('Exit disabled'); },
        features: {}, platform: 'win32' }) },
    ...publisher, ...snapshots, localSnapshotRevision, routeLocalSnapshotRequest, executeLocalSnapshotOperation,
  });
  Object.assign(context, {
    global: context, commonjsGlobal: context, require$$0: buffer, createHash: crypto.createHash,
    getDefaultExportFromCjs: value => value && value.__esModule && Object.hasOwn(value, 'default') ? value.default : value,
  });
  const loads = [];
  let network = 0;
  let diagnostic;
  context.runCloudFusionPublication = options => publisher.runCloudFusionPublication({ ...options,
    async generate(...args) {
      try {
        const response = await options.generate(...args);
        if (!response.ok) diagnostic = { status: response.status, body: await response.clone().text() };
        return response;
      } catch (error) {
        diagnostic = { error: error.message };
        throw error;
      }
    },
  });
  context.fetch = async () => { network++; throw Error('Network disabled'); };
  context.routeExtensionSyncRequest = async () => null;
  context.webManagementEnvForRequest = (_, env) => env;
  const importModuleDynamically = multipartModules(form, context);
  vm.runInContext(strip(patched) + '\nglobalThis.offline={DO:LegacySubStoreDO,stateKey:STATE_KEY,workerEntry};',
    context, { filename: 'index.js', importModuleDynamically });
  context.__loadSubStoreEntry__ = async () => {
    vm.runInContext('(function(){' + main + '\n})();', context, { timeout: 10000 });
  };
  const nodes = Array.from({ length: 150 }, (_, index) => proxy('Node ' + index, index));
  const store = new Map([[context.offline.stateKey, wrapped(config([{
    name: 'Alpha', source: 'local', url: '', content: JSON.stringify({ proxies: nodes }), process: [],
  }]))]]);
  const env = { SUB_STORE_FUSION_CONTROL_TOKEN: controlToken, SUB_STORE_FRONTEND_BACKEND_PATH: '/fixture-private',
    SUB_STORE_DATA: { async get() { return null; }, async put() { throw Error('Unexpected publication'); } },
  };
  let owner;
  env.OWNER_DO = { idFromName: value => value, get: () => owner };
  const ownerWrites = [];
  const storage = {
    get: async key => store.get(key),
    put: async (key, value) => { ownerWrites.push(key); store.set(key, value); },
    transaction: async callback => callback(storage),
  };
  owner = new context.offline.DO({
    storage,
    waitUntil: promise => loads.push(promise), abort() { throw Error('Unexpected abort'); },
  }, env);
  const preview = await context.offline.workerEntry.fetch(new Request('https://fixture.example/api/cloud-fusion/preview', {
    method: 'POST', headers: { Authorization: 'Bearer ' + controlToken },
  }), env);
  const result = await preview.json();
  assert.equal(preview.status, 200, JSON.stringify({ result, diagnostic }));
  assert.equal(result.status, 'validated');
  assert.equal(result.nodes, 150);
  assert.equal(result.airports, 1);
  const missing = await context.offline.workerEntry.fetch(new Request('https://fixture.example/download/collection/'
    + encodeURIComponent('融合机场') + '/ClashMeta'), env);
  assert.equal(missing.status, 503);
  assert.equal(network, 0);
  assert.equal(loads.length, 0);

  const sourceScript = `function operator(proxies) {
    const args = $arguments;
    const airport = args.name || 'Mirror';
    const separator = args.separator || '-';
    return proxies.map(proxy => ({ ...proxy, name: \`${'${airport}'}${'${separator}'}${'${proxy.name}'}\` }));
  }`;
  const mirror = (name, endpoint) => ({
    name, source: 'remote', url: endpoint, ignoreFailedRemoteSub: 'disabled', process: [{
      type: 'Script Operator', args: { mode: 'script', content: sourceScript, arguments: {} },
    }],
  });
  const cloud = config([mirror('Broken', 'https://broken.invalid/sub'), mirror('Healthy', 'https://healthy.invalid/sub')]);
  cloud.collections[0].firstSubFlow = false;
  store.set(context.offline.stateKey, wrapped(cloud));
  const sources = new Set();
  context.fetch = async url => {
    const hostname = new URL(url).hostname;
    assert.ok(['broken.invalid', 'healthy.invalid'].includes(hostname), 'Unexpected exterior fixture host');
    sources.add(hostname);
    return hostname === 'broken.invalid' ? new Response('Unavailable', { status: 500 })
      : new Response(content(['Raw']), { headers: { 'Content-Type': 'text/yaml' } });
  };
  const previewMirror = () => context.offline.workerEntry.fetch(new Request('https://fixture.example/api/cloud-fusion/preview', {
    method: 'POST', headers: { Authorization: 'Bearer ' + controlToken },
  }), env);
  const healthyMirror = await previewMirror();
  assert.equal(healthyMirror.status, 200, JSON.stringify({ result: await healthyMirror.clone().json(), diagnostic }));
  assert.equal((await healthyMirror.json()).nodes, 150);
  assert.deepEqual([...sources].sort(), ['broken.invalid', 'healthy.invalid']);
  cloud.collections[0].subscriptions = ['Broken'];
  store.set(context.offline.stateKey, wrapped(cloud));
  const noMirror = await previewMirror();
  assert.equal(noMirror.status, 503);
  assert.deepEqual(await noMirror.json(), { status: 'retained', code: 'source_generation_failed', detail: {
    phase: 'native_generation', httpStatus: 500, nativeCode: 'INTERNAL_SERVER_ERROR', reason: 'member_failed', sourceIndices: [1],
  } });
  assert.equal(ownerWrites.length, 0);

  env.SUB_STORE_EXTENSION_BACKEND_PATH = '/ext-' + 'c'.repeat(64);
  env.SUB_STORE_SOURCE_SNAPSHOT_POLICIES = JSON.stringify([{ name: 'Broken', minNodes: 150 }]);
  const rawRoute = 'https://fixture.example' + env.SUB_STORE_EXTENSION_BACKEND_PATH + '/api/source-snapshot/Broken';
  const beforeCapture = await context.offline.workerEntry.fetch(new Request(rawRoute), env);
  const { revision } = (await beforeCapture.json()).data;
  const captured = await context.offline.workerEntry.fetch(new Request(rawRoute, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      content: content(['Raw']), expectedRevision: revision, expectedUrl: cloud.subs[0].url, url: cloud.subs[0].url,
    }),
  }), env);
  const savedCapture = await captured.json();
  assert.equal(captured.status, 200, JSON.stringify(savedCapture));
  assert.equal(savedCapture.data.status, 'updated');
  assert.equal(savedCapture.data.nodeCount, 150);
  assert.deepEqual(ownerWrites, [snapshots.cloudSourceStorageKey('Broken')]);
  const recovered = await previewMirror();
  assert.equal(recovered.status, 200, JSON.stringify({ result: await recovered.clone().json(), diagnostic }));
  assert.equal((await recovered.json()).nodes, 150);

  const kv = new Map();
  let gistContent = content(['Previous']);
  let gistWrites = 0;
  let failReplica = false;
  let failFinalAttempt = false;
  env.SUB_STORE_FUSION_PUBLISH_ENABLED = true;
  env.SUB_STORE_FUSION_GIST_TOKEN = 'fixture-token';
  env.SUB_STORE_DATA = {
    async get(key, type) { return kv.has(key) && type === 'json' ? JSON.parse(kv.get(key)) : kv.get(key) ?? null; },
    async put(key, value) {
      assert.equal(key, pairKey);
      if (failReplica) throw Error('Replica fault fixture');
      kv.set(key, value);
    },
  };
  const putOwner = storage.put;
  storage.put = async (key, value) => {
    if (failFinalAttempt && key === 'scki:cloud-fusion:attempt:v1' && value.status === 'retained') {
      throw Error('Final status fault fixture');
    }
    await putOwner(key, value);
  };
  context.runCloudFusionPublication = options => publisher.runCloudFusionPublication({
    ...options, gistRawUrl: gist, async request(url, init) {
      if (url.startsWith('https://gist.githubusercontent.com/')) return new Response(gistContent);
      assert.equal(url, 'https://api.github.com/gists/' + gistId);
      if (init.method === 'PATCH') {
        const { files } = JSON.parse(init.body);
        assert.deepEqual(Object.keys(files), ['Fusion']);
        gistContent = files.Fusion.content;
        gistWrites++;
        return new Response('{}');
      }
      return Response.json({ id: gistId, files: { Fusion: { filename: 'Fusion', content: gistContent, truncated: false,
        raw_url: gist.replace('/raw/', '/raw/' + 'b'.repeat(40) + '/') } } });
    },
  });
  assert.equal((await owner.runCloudFusion('publish')).status, 'published');
  const firstPair = kv.get(pairKey);
  const firstRevision = store.get('scki:cloud-fusion:receipt:v1').revision;
  failReplica = true;
  failFinalAttempt = true;
  const update = await context.offline.workerEntry.fetch(new Request(rawRoute, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      content: content(['Raw']).replace('edge0.example', 'changed.example'),
      expectedRevision: savedCapture.data.revision, expectedUrl: cloud.subs[0].url, url: cloud.subs[0].url,
    }),
  }), env);
  assert.equal((await update.json()).data.status, 'updated');
  assert.equal(loads.length, 1);
  await Promise.all(loads);
  assert.equal(gistWrites, 2);
  assert.equal(kv.get(pairKey), firstPair);
  assert.equal(store.get('scki:cloud-fusion:attempt:v1').needsReconcile, true);
  failReplica = false;
  failFinalAttempt = false;
  const scheduled = [];
  await context.offline.workerEntry.scheduled({}, env, { waitUntil: task => scheduled.push(task) });
  await Promise.all(scheduled);
  assert.equal(gistWrites, 2);
  assert.equal(JSON.parse(kv.get(pairKey)).content, gistContent);
  assert.equal(store.get('scki:cloud-fusion:receipt:v1').revision, firstRevision);
  assert.equal(store.get('scki:cloud-fusion:attempt:v1').needsReconcile, false);
});
