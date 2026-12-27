const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const test = require('node:test');

const synchronizer = import('../../SubStore/scripts/sync-fusion-membership.mjs');
const membership = import('../../SubStore/scripts/fusion-membership.mjs');
const keys = {
  primary: 'static:fusion:contract:v1',
  recovery: 'static:fusion:recovery-contract:v1',
  replica: 'static:fusion:clashmeta',
  pair: 'static:fusion:verified-pair:v1',
  snapshot: 'scki:local-substore-sync:v1',
};
const localUrl = 'http://127.0.0.1:38324';
const gistUrl = 'https://gist.githubusercontent.com/test/0123456789abcdef0123456789abcdef/raw/Fusion';
const kvBase = 'https://api.cloudflare.com/client/v4/accounts/test/storage/kv/namespaces/test/values/';
const fixedClock = Date.parse('2026-12-19T00:00:00Z');
const contract = (requiredNamePrefixes, minimumNodes = 150) => ({ schemaVersion: 1, minimumNodes, requiredNamePrefixes });
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const clone = structuredClone;

function sub(name, brand = name) {
  return {
    name, displayName: brand, url: `https://example.invalid/${name}`, proxy: 'local-only',
    process: [{ type: 'Script Operator', args: { mode: 'script', content: `const airport = String(args.name || '${brand}').trim();\nconst separator = '-';` } }],
  };
}

function guard(policy) {
  return {
    type: 'Script Operator',
    args: { mode: 'script', content: `function operator(proxies) {\n  const contract = ${JSON.stringify(policy)};\n  validateFusionPublication(proxies, contract);\n  return proxies;\n}` },
  };
}

function yamlBody(prefixes, count = 170, { offset = 0, transform = (proxies) => proxies } = {}) {
  const proxies = Array.from({ length: count }, (_, index) => ({
    name: `🇯🇵 ${prefixes[index % prefixes.length]}${index + offset}`,
    type: 'ss', server: 'example.invalid', port: 443, cipher: 'aes-128-gcm', password: 'example',
  }));
  return 'proxies:\n  ' + JSON.stringify(transform(proxies));
}

// The I/O test fixture uses a flow-style sequence, which the injected parser decodes independently.
function fixtureParser(text) {
  return {
    errors: [], warnings: text.includes('!unresolved') ? [{}] : [],
    toJS: () => ({ proxies: JSON.parse(text.slice('proxies:\n'.length)) }),
  };
}

function snapshot(collection, subs, extra = {}) {
  const cloudCopy = ({ proxy: _proxy, ...rest }) => rest;
  const data = JSON.stringify({ subs: subs.map(cloudCopy), collections: [cloudCopy(collection)], settings: {}, artifacts: [] });
  return JSON.stringify({ schemaVersion: 1, revision: sha256(data), data, generatedAt: '2026-12-18T00:00:00Z',
    subscriptionUserinfo: 'preserved', ...extra });
}

function fixture({ prefixes = ['A-', 'B-'], minimum = 150, publishedMembers = [sub('A'), sub('B')], parser = fixtureParser } = {}) {
  const policy = contract(prefixes, minimum);
  const collection = { name: 'Fusion group', displayName: 'Kept', ignoreFailedRemoteSub: 'disabled', proxy: 'local-only',
    subscriptions: publishedMembers.map(({ name }) => name), process: [{ type: 'Sort Operator' }, guard(policy)] };
  const oldYaml = yamlBody(prefixes, Math.max(minimum, 170));
  const state = {
    collection, subs: [...publishedMembers, sub('Independent')], gist: oldYaml, preview: oldYaml, publish: oldYaml,
    artifact: { name: 'Fusion', source: collection.name, type: 'collection', platform: 'ClashMeta',
      url: gistUrl, updated: fixedClock - 120_000 },
    cloud: { primary: JSON.stringify(policy), recovery: JSON.stringify(policy), replica: oldYaml,
      pair: JSON.stringify({ contract: policy, content: oldYaml }),
      snapshot: snapshot(collection, publishedMembers, { independent: { enabled: true } }) },
    calls: [], writes: [], failKey: null, onRequest: () => {},
  };

  const json = (body, status) => Response.json(body, { status });
  const success = (data) => json({ status: 'success', data });
  async function request(url, { method, body }) {
    state.calls.push({ url, method });
    state.onRequest(url, method);
    if (url.origin === new URL(localUrl).origin) {
      const path = decodeURIComponent(url.pathname);
      if (path === '/api/subs') return success(state.subs);
      if (path === '/api/collection/Fusion group') {
        if (method === 'PATCH') {
          const patch = JSON.parse(body);
          assert.deepEqual(Object.keys(patch), ['process']);
          state.writes.push('process');
          Object.assign(state.collection, patch);
        }
        return success(state.collection);
      }
      if (path === '/api/artifact/Fusion') return success(state.artifact);
      if (path === '/download/collection/Fusion group/ClashMeta') {
        assert.equal(url.searchParams.get('noFlow'), 'true');
        return state.preview === null ? new Response(null, { status: 500 }) : new Response(state.preview);
      }
      if (path === '/api/sync/artifact/Fusion') {
        state.writes.push('publish');
        state.artifact.updated = fixedClock;
        if (state.publish !== null) state.gist = state.publish;
        return success(state.artifact);
      }
    }
    if (url.href === gistUrl) return state.gist === null ? new Response(null, { status: 404 }) : new Response(state.gist);
    if (url.href.startsWith(kvBase)) {
      const key = Object.keys(keys).find((name) => keys[name] === decodeURIComponent(url.href.slice(kvBase.length)));
      assert.ok(key);
      if (method === 'PUT') {
        if (state.failKey === key) return json({ success: false }, 500);
        state.cloud[key] = body;
        state.writes.push(key);
        return json({ success: true });
      }
      return state.cloud[key] === null ? new Response(null, { status: 404 }) : new Response(state.cloud[key]);
    }
    assert.fail('unexpected transport call');
  }

  state.run = async (mode = '--apply') => (await synchronizer).syncFusionMembership({
    mode, request, parseDocument: parser, localUrl, collection: collection.name, artifact: 'Fusion', gistUrl, kvBase,
    now: () => fixedClock,
  });
  return state;
}

test('unchanged uses only local metadata and KV reads and never republishes', async () => {
  const state = fixture();
  assert.deepEqual(await state.run(), { status: 'unchanged' });
  assert.equal(state.calls.length, 7);
  assert.ok(state.calls.every(({ method, url }) => method === 'GET' && url.href !== gistUrl));
  assert.deepEqual(state.writes, []);
});

test('check reports changes without PATCH, preview, publication or KV writes', async () => {
  const state = fixture();
  state.collection.subscriptions.push('Independent');
  assert.deepEqual(await state.run('--check'), { status: 'changes_required' });
  assert.equal(state.calls.length, 7);
  assert.deepEqual(state.writes, []);
});

test('adds one member, verifies Gist, updates primary, replica, recovery then projected snapshot and is idempotent', async () => {
  const state = fixture();
  state.collection.subscriptions.push('C');
  state.subs.push(sub('C'));
  state.preview = yamlBody(['A-', 'B-', 'C-']);
  state.publish = yamlBody(['A-', 'B-', 'C-'], 170, { transform: (nodes) => nodes.reverse() });
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['process', 'publish', 'pair', 'primary', 'replica', 'recovery', 'snapshot']);
  assert.equal(state.cloud.primary, JSON.stringify(contract(['A-', 'B-', 'C-'])));
  assert.equal(state.cloud.recovery, state.cloud.primary);
  assert.equal(state.cloud.replica, state.publish);
  assert.deepEqual(JSON.parse(state.cloud.pair), { contract: contract(['A-', 'B-', 'C-']), content: state.publish });
  const envelope = JSON.parse(state.cloud.snapshot);
  assert.equal(envelope.revision, sha256(envelope.data));
  assert.equal(envelope.generatedAt, new Date(fixedClock).toISOString());
  assert.equal(envelope.subscriptionUserinfo, 'preserved');
  assert.deepEqual(envelope.independent, { enabled: true });
  const data = JSON.parse(envelope.data);
  assert.deepEqual(data.subs.map(({ name }) => name), ['A', 'B', 'C']);
  assert.ok([...data.subs, ...data.collections].every((item) => !Object.hasOwn(item, 'proxy')));
  assert.deepEqual(data.settings, {});
  assert.deepEqual(data.artifacts, []);
  assert.deepEqual(await state.run(), { status: 'unchanged' });
  assert.equal(state.writes.length, 7);
});

test('removes a member and rejects the removed prefix from the new replica', async () => {
  const state = fixture();
  state.collection.subscriptions.pop();
  state.preview = state.publish = yamlBody(['A-']);
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['process', 'publish', 'pair', 'primary', 'replica', 'recovery', 'snapshot']);
  assert.equal(state.cloud.primary, JSON.stringify(contract(['A-'])));
  assert.doesNotMatch(state.cloud.replica, /🇯🇵 B-/u);
});

test('same-brand member removal with unchanged contract requires real new nodes', async () => {
  const state = fixture({ prefixes: ['A-'], publishedMembers: [sub('a-one', 'A'), sub('a-two', 'A')] });
  state.collection.subscriptions.pop();
  state.preview = state.publish = yamlBody(['A-'], 172, { offset: 6000 });
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['publish', 'pair', 'replica', 'snapshot']);
  assert.deepEqual(await state.run(), { status: 'unchanged' });
});

test('publishes for same-brand members with identical names but different connections', async () => {
  const state = fixture({ prefixes: ['A-'], publishedMembers: [sub('a-one', 'A'), sub('a-two', 'A')] });
  state.collection.subscriptions.pop();
  state.preview = state.publish = yamlBody(['A-'], 170, { transform: (nodes) =>
    nodes.map((node) => ({ ...node, server: 'retained.example.invalid' })) });
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['publish', 'pair', 'replica', 'snapshot']);
  assert.match(JSON.parse(state.cloud.pair).content, /retained\.example\.invalid/);
});

test('acknowledges new Gist with randomized display suffixes and fingerprints', async () => {
  const state = fixture();
  state.collection.subscriptions.push('Independent');
  state.preview = yamlBody(['A-', 'B-', 'Independent-']);
  state.publish = yamlBody(['A-', 'B-', 'Independent-'], 170, { transform: (nodes) => nodes.map((node) => ({
    ...node, name: node.name + '-transient', 'client-fingerprint': 'randomized',
  })).reverse() });
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.match(JSON.parse(state.cloud.pair).content, /-transient/);
  assert.deepEqual(await state.run(), { status: 'unchanged' });
});

test('rejects native Gist readback using a different account even when every name matches', async () => {
  const state = fixture();
  state.collection.subscriptions.push('Independent');
  state.preview = yamlBody(['A-', 'B-', 'Independent-']);
  state.publish = yamlBody(['A-', 'B-', 'Independent-'], 170, { transform: (nodes) =>
    nodes.map((node) => ({ ...node, password: 'different-fixture-account' })) });
  const before = clone(state.cloud);
  assert.deepEqual(await state.run(), { status: 'pending_gist' });
  assert.deepEqual(state.writes, ['process', 'publish']);
  assert.deepEqual(state.cloud, before);
});

test('overlapping retired prefix is not accepted on positive prefix matching alone', async () => {
  const state = fixture({ prefixes: ['A-', 'A-Plus-'], publishedMembers: [sub('a', 'A'), sub('plus', 'A-Plus')] });
  const staleGist = state.gist;
  state.collection.subscriptions.pop();
  state.preview = state.publish = yamlBody(['A-']);
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['process', 'publish', 'pair', 'primary', 'replica', 'recovery', 'snapshot']);
  assert.doesNotMatch(state.cloud.replica, /A-Plus-/u);
  const expected = { ...contract(['A-']), retiredNamePrefixes: ['A-Plus-'] };
  assert.deepEqual(JSON.parse(state.cloud.primary), expected);
  assert.deepEqual(JSON.parse(state.cloud.recovery), expected);
  assert.deepEqual(JSON.parse(state.cloud.pair).contract, expected);
  assert.doesNotMatch(state.collection.process.at(-1).args.content, /retiredNamePrefixes/u);

  state.gist = staleGist;
  assert.deepEqual(await state.run(), { status: 'unchanged' });
  assert.equal(state.writes.length, 7);
  state.cloud.replica = staleGist;
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes.slice(7), ['replica']);
  assert.doesNotMatch(state.cloud.replica, /A-Plus-/u);
});

test('re-adding an overlapping retired source drops the tombstone and preserves the other suffixes', async () => {
  const state = fixture({ prefixes: ['A-', 'A-Other-'], publishedMembers: [sub('a', 'A'), sub('other', 'A-Other')] });
  const seeded = { ...contract(['A-', 'A-Other-']), retiredNamePrefixes: ['A-Old-', 'A-Plus-'] };
  state.cloud.primary = state.cloud.recovery = JSON.stringify(seeded);
  state.cloud.pair = JSON.stringify({ contract: seeded, content: state.cloud.replica });
  state.subs.push(sub('plus', 'A-Plus'));
  state.collection.subscriptions.push('plus');
  state.preview = state.publish = yamlBody(['A-', 'A-Other-', 'A-Plus-']);
  assert.deepEqual(await state.run(), { status: 'updated' });
  const expected = { ...contract(['A-', 'A-Other-', 'A-Plus-']), retiredNamePrefixes: ['A-Old-'] };
  assert.deepEqual(JSON.parse(state.cloud.primary), expected);
  assert.deepEqual(JSON.parse(state.cloud.recovery), expected);
  assert.deepEqual(JSON.parse(state.cloud.pair).contract, expected);
  assert.deepEqual(await state.run(), { status: 'unchanged' });
});

test('retirement does not reject a longer active prefix and is dropped without an active ancestor', async () => {
  const state = fixture({ prefixes: ['A-', 'A-Plus-Pro-'], publishedMembers: [sub('a', 'A'), sub('pro', 'A-Plus-Pro')] });
  const seeded = { ...contract(['A-', 'A-Plus-Pro-']), retiredNamePrefixes: ['A-Plus-'] };
  state.cloud.primary = state.cloud.recovery = JSON.stringify(seeded);
  state.cloud.pair = JSON.stringify({ contract: seeded, content: state.cloud.replica });
  assert.deepEqual(await state.run(), { status: 'unchanged' });
  state.collection.subscriptions.shift();
  state.preview = state.publish = yamlBody(['A-Plus-Pro-']);
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(JSON.parse(state.cloud.primary), contract(['A-Plus-Pro-']));
  assert.deepEqual(JSON.parse(state.cloud.pair).contract, contract(['A-Plus-Pro-']));
  assert.deepEqual(await state.run(), { status: 'unchanged' });
});

test('a malformed cloud-only retire field fails closed without mutating the local backend', async () => {
  const state = fixture();
  state.cloud.primary = JSON.stringify({ ...contract(['A-', 'B-']), retiredNamePrefixes: ['A-'] });
  await assert.rejects(state.run(), { code: 'invalid_cloud_state' });
  assert.deepEqual(state.writes, []);
});

for (const [label, candidate] of [
  ['sub unavailable', null],
  ['missing required prefix', yamlBody(['A-', 'C-'])],
  ['invalid YAML', 'proxies:\n' + '['.repeat(420)],
  ['YAML warning', yamlBody(['A-', 'B-', 'C-']) + ' !unresolved'],
  ['duplicate proxy names', yamlBody(['A-', 'B-', 'C-'], 170, { transform: (nodes) => [...nodes, clone(nodes[0])] })],
  ['foreign prefix', yamlBody(['A-', 'B-', 'C-', 'Retired-'])],
  ['below the node floor', yamlBody(['A-', 'B-', 'C-'], 149)],
  ['error placeholder', yamlBody(['A-', 'B-', 'C-'], 170, { transform: (nodes) => {
    nodes[0].name += '请去官网获取新订阅链接';
    return nodes;
  } })],
]) {
  test(`keeps the old cloud publication for ${label}`, async () => {
    const state = fixture();
    state.collection.subscriptions.push('C');
    state.subs.push(sub('C'));
    const before = clone(state.cloud);
    state.preview = candidate;
    assert.deepEqual(await state.run(), { status: 'pending_candidate' });
    assert.deepEqual(state.cloud, before);
    assert.deepEqual(state.writes, ['process']);
  });
}

test('keeps an existing higher minimum when the Gist and new candidate are below it', async () => {
  const state = fixture({ minimum: 210 });
  state.collection.subscriptions.pop();
  state.preview = yamlBody(['A-'], 180);
  const before = clone(state.cloud);
  assert.deepEqual(await state.run(), { status: 'pending_candidate' });
  assert.deepEqual(state.cloud, before);
  assert.deepEqual(state.writes, ['process']);
});

test('repairs only a damaged legacy replica from the same-policy verified pair while Gist is down', async () => {
  const state = fixture();
  const backup = state.cloud.replica;
  state.cloud.replica = 'broken';
  state.gist = null;
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['replica']);
  assert.equal(state.cloud.replica, backup);
  assert.ok(state.calls.every(({ url }) => url.href !== gistUrl));
});

test('seeds a missing verified pair directly from the healthy legacy replica', async () => {
  const state = fixture();
  state.cloud.pair = null;
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['pair']);
  assert.deepEqual(JSON.parse(state.cloud.pair), { contract: contract(['A-', 'B-']), content: state.cloud.replica });
  assert.deepEqual(await state.run(), { status: 'unchanged' });
});

test('seeds the previous pair before a transition when migrating without an atomic fallback', async () => {
  const state = fixture();
  state.cloud.pair = null;
  const oldReplica = state.cloud.replica;
  state.collection.subscriptions.pop();
  state.preview = state.publish = yamlBody(['A-']);
  assert.deepEqual(await state.run(), { status: 'pending_gist' });
  assert.deepEqual(state.writes, ['process', 'pair']);
  assert.deepEqual(JSON.parse(state.cloud.pair), { contract: contract(['A-', 'B-']), content: oldReplica });
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['process', 'pair', 'publish', 'pair', 'primary', 'replica', 'recovery', 'snapshot']);
});

test('changes to locally computed traffic info do not update the cloud envelope', async () => {
  const state = fixture();
  state.collection.subUserinfo = 'upload=17';
  assert.deepEqual(await state.run(), { status: 'unchanged' });
  assert.deepEqual(state.writes, []);
});

test('native preview traffic metadata changes do not abort a real transition', async () => {
  const state = fixture();
  state.collection.subscriptions.push('Independent');
  state.preview = state.publish = yamlBody(['A-', 'B-', 'Independent-']);
  state.onRequest = (url) => {
    if (url.pathname.startsWith('/download/')) state.collection.subUserinfo = 'upload=17';
  };
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.equal(JSON.parse(JSON.parse(state.cloud.snapshot).data).collections[0].subUserinfo, 'upload=17');
});

test('retains old contract and replica while waiting for Gist readback then resumes without a second publish', async () => {
  const state = fixture();
  state.collection.subscriptions.pop();
  state.preview = yamlBody(['A-']);
  state.publish = null;
  const initial = clone(state.cloud);
  assert.deepEqual(await state.run(), { status: 'pending_gist' });
  assert.deepEqual(await state.run(), { status: 'pending_gist' });
  assert.deepEqual(state.cloud, initial);
  assert.deepEqual(state.writes, ['process', 'publish']);
  state.gist = state.preview;
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['process', 'publish', 'pair', 'primary', 'replica', 'recovery', 'snapshot']);
});

test('recovers from a KV failure after the new primary is serving the validated Gist', async () => {
  const state = fixture();
  state.collection.subscriptions.pop();
  state.preview = state.publish = yamlBody(['A-']);
  const previous = clone(state.cloud);
  state.failKey = 'replica';
  await assert.rejects(state.run(), { code: 'kv_unavailable' });
  assert.deepEqual(state.writes, ['process', 'publish', 'pair', 'primary']);
  assert.equal(state.cloud.recovery, previous.recovery);
  assert.equal(state.cloud.replica, previous.replica);
  assert.equal(state.cloud.snapshot, previous.snapshot);
  state.failKey = null;
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(state.writes, ['process', 'publish', 'pair', 'primary', 'replica', 'recovery', 'snapshot']);
});

test('detects selected collection edits from preview to native synchronization', async () => {
  const state = fixture();
  state.collection.subscriptions.push('Independent');
  state.preview = yamlBody(['A-', 'B-', 'Independent-']);
  state.onRequest = (url) => {
    if (url.pathname.startsWith('/download/')) state.collection.displayName = 'Edited in frontend';
  };
  const before = clone(state.cloud);
  await assert.rejects(state.run(), { code: 'concurrent_change' });
  assert.deepEqual(state.writes, ['process']);
  assert.deepEqual(state.cloud, before);
  assert.equal(state.collection.displayName, 'Edited in frontend');
});

test('checks up-to-date local operators immediately before sending a process PATCH', async () => {
  const state = fixture();
  state.collection.subscriptions.push('Independent');
  let pairReads = 0;
  state.onRequest = (url) => {
    if (url.href.startsWith(kvBase) && decodeURIComponent(url.pathname).endsWith(keys.pair) && ++pairReads === 2) {
      state.collection.process[0].customName = 'Edited while Cloudflare reads were running';
    }
  };
  await assert.rejects(state.run(), { code: 'concurrent_change' });
  assert.deepEqual(state.writes, []);
  assert.equal(state.collection.process[0].customName, 'Edited while Cloudflare reads were running');
});

test('detects changes to the cloud envelope before it overwrites owner metadata', async () => {
  const state = fixture();
  state.collection.displayName = 'Fresh local metadata';
  let observed = false;
  state.onRequest = (url) => {
    if (!url.href.startsWith(kvBase) || !url.pathname.endsWith(encodeURIComponent(keys.snapshot))) return;
    if (observed) state.cloud.snapshot = JSON.stringify({ ...JSON.parse(state.cloud.snapshot), subscriptionUserinfo: 'new owner metadata' });
    observed = true;
  };
  await assert.rejects(state.run(), { code: 'concurrent_change' });
  assert.deepEqual(state.writes, []);
  assert.equal(JSON.parse(state.cloud.snapshot).subscriptionUserinfo, 'new owner metadata');
});

test('conflicting Gist binding refuses to invoke the publication endpoint', async () => {
  const state = fixture();
  state.collection.subscriptions.pop();
  state.preview = yamlBody(['A-']);
  state.artifact.url = gistUrl.replace('/test/', '/other/');
  await assert.rejects(state.run(), { code: 'artifact_mismatch' });
  assert.deepEqual(state.writes, ['process']);
});

test('tag-selected membership is projected with no unrelated subscriptions', async () => {
  const state = fixture();
  state.collection.subscriptionTags = ['fusion group'];
  state.subs.push({ ...sub('C'), tag: ['fusion group'] });
  state.preview = state.publish = yamlBody(['A-', 'B-', 'C-']);
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.deepEqual(JSON.parse(JSON.parse(state.cloud.snapshot).data).subs.map(({ name }) => name), ['A', 'B', 'C']);
});

test('invalid CLI configuration returns a typed error and hides module paths', () => {
  const unsafePath = resolve('sensitive-file-fixture-does-not-exist.mjs');
  const execution = spawnSync(process.execPath, [resolve('SubStore/scripts/sync-fusion-membership.mjs'), '--check'], {
    env: { ...process.env, FUSION_LOCAL_URL: localUrl, FUSION_COLLECTION: 'Fusion group', FUSION_ARTIFACT: 'Fusion',
      FUSION_GIST_URL: gistUrl, FUSION_KV_BASE: kvBase, FUSION_TRANSPORT_MODULE: unsafePath, FUSION_YAML_MODULE: unsafePath },
    encoding: 'utf8',
  });
  assert.equal(execution.status, 1);
  assert.deepEqual(JSON.parse(execution.stderr), { status: 'error', code: 'invalid_configuration' });
  assert.equal(execution.stdout, '');
});

test('configured YAML package rejects actually malformed mappings and unknown tags', { skip: !process.env.FUSION_TEST_YAML_MODULE }, async () => {
  const yaml = await import(pathToFileURL(process.env.FUSION_TEST_YAML_MODULE).href);
  const state = fixture({ parser: yaml.parseDocument ?? yaml.default.parseDocument });
  state.collection.subscriptions.pop();
  const previous = clone(state.cloud);
  state.preview = yamlBody(['A-']) + '\nproxies: []';
  assert.deepEqual(await state.run(), { status: 'pending_candidate' });
  state.preview = yamlBody(['A-']).replace('[{"name"', '[!unknown {"name"');
  assert.deepEqual(await state.run(), { status: 'pending_candidate' });
  assert.deepEqual(state.cloud, previous);
  state.preview = state.publish = yamlBody(['A-']);
  assert.deepEqual(await state.run(), { status: 'updated' });
  assert.equal((await membership).validateCandidateNames(['A-1'], contract(['A-'], 1)).nodes, 1);
});
