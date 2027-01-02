const { test } = require('node:test');
const assert = require('node:assert/strict');

const input = import('../../SubStore/scripts/source-snapshot.mjs');
const local = import('../../SubStore/scripts/local-snapshot.mjs');
const prefix = '/ext-' + 'd'.repeat(64);
const name = 'Remote';
const oldUrl = 'https://provider.example/sub?token=one';
const newUrl = 'https://provider.example/sub?token=two';
const node = { name: 'Example node', type: 'ss', server: 'edge.example', port: 443, cipher: 'aes-128-gcm', password: 'fixture' };
const first = JSON.stringify({ proxies: [node] });
const second = JSON.stringify({ proxies: [{ ...node, name: 'Updated node' }] });

function remoteFixture(sourceName = name, sourceUrl = oldUrl) {
  let state = { name: sourceName, source: 'remote', url: sourceUrl, content: '', mergeSources: 'remoteFirst', ua: 'FixtureAgent', process: [{ type: 'Fixture processor' }] };
  let records, writes = 0;
  const env = { SUB_STORE_EXTENSION_BACKEND_PATH: prefix, SUB_STORE_SOURCE_SNAPSHOT_POLICIES: JSON.stringify([{ name: sourceName, minNodes: 1 }]),
    __readCloudSourceSnapshot: async () => records };
  const adapters = {
    readSubscription: async () => state,
    readRecords: env.__readCloudSourceSnapshot,
    previewSubscription: async candidate => {
      if (candidate.source !== 'local' || candidate.url !== '' || candidate.mergeSources !== '' || candidate.ignoreFailedRemoteSub !== false) throw Error('unsafe preview');
      assert.deepEqual(candidate.process, state.process);
      const original = JSON.parse(candidate.content).proxies;
      return { original, processed: original.map(proxy => ({ ...proxy, name: 'Processed ' + proxy.name })) };
    },
    commit: async (nextState, nextRecords) => { state = nextState; records = nextRecords; writes++; return true; },
  };
  return { env, adapters, records: () => records, writes: () => writes, restore: () => { state = { ...state, url: oldUrl }; } };
}

async function requestSnapshot(fixture, body, target = name) {
  const { routeSourceSnapshotRequest, executeCloudSourceOperation } = await input;
  const req = new Request('https://cloud.example' + prefix + '/api/source-snapshot/' + target, body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : undefined);
  const { response } = await routeSourceSnapshotRequest(req, fixture.env, undefined,
    (selected, payload) => executeCloudSourceOperation(fixture.env, selected, payload, fixture.adapters));
  return { status: response.status, json: await response.json() };
}

test('raw remote capture validates native preview, then commits URL and a full recoverable snapshot together', async () => {
  const fixture = remoteFixture();
  const { json: { data: initial } } = await requestSnapshot(fixture);
  assert.equal(initial.capture, 'raw');
  assert.equal(initial.userAgent, 'FixtureAgent');
  const draft = { expectedUrl: oldUrl, expectedRevision: initial.revision, url: oldUrl, content: first };
  const { json: { data: validation } } = await requestSnapshot(fixture, { ...draft, dryRun: true });
  assert.equal(validation.status, 'dry_run');
  assert.equal(fixture.writes(), 0);
  assert.equal((await requestSnapshot(fixture, { ...draft, process: [] })).status, 400);
  assert.equal((await requestSnapshot(fixture, draft, 'Other')).status, 403);
  assert.equal((await requestSnapshot(fixture, { ...draft, content: '{"proxies":[]}' })).status, 400);
  const warningContent = JSON.stringify({ proxies: [{ ...node, name: '请复制新订阅链接重新导入更新' }] });
  assert.equal((await requestSnapshot(fixture, { ...draft, content: warningContent })).status, 400);
  assert.equal(fixture.writes(), 0);
  const { json: { data: firstWrite } } = await requestSnapshot(fixture, draft);
  assert.equal(firstWrite.status, 'updated');
  assert.equal(firstWrite.contentHash, validation.contentHash);
  assert.equal(firstWrite.expiresAt, null);
  assert.equal((await requestSnapshot(fixture, draft)).status, 409);
  const { json: { data: updated } } = await requestSnapshot(fixture, { ...draft, expectedRevision: firstWrite.revision, url: newUrl, content: second });
  assert.equal(updated.status, 'updated');
  assert.equal((await fixture.adapters.readSubscription()).url, newUrl);
  const { json: { data: readback } } = await requestSnapshot(fixture);
  assert.equal(readback.available, true);
  assert.equal(readback.contentHash, updated.contentHash);
  assert.equal(readback.revision, updated.revision);
  assert.equal(fixture.writes(), 2);
  assert.doesNotMatch(JSON.stringify(readback), /token=|password|edge\.example/);
  fixture.restore();
  assert.equal((await requestSnapshot(fixture)).json.data.contentHash, firstWrite.contentHash);
});

test('last cloud capture survives legacy expiration, but auth denial, other URLs and User-Agents do not use it', async () => {
  const { fetchWithSourceSnapshot } = await input;
  const fixture = remoteFixture();
  const { json: { data: initial } } = await requestSnapshot(fixture);
  await requestSnapshot(fixture, { content: first, expectedUrl: oldUrl, expectedRevision: initial.revision, url: oldUrl });
  fixture.records()[0].capturedAt -= 5 * 86400 * 1000;
  const options = { headers: { 'User-Agent': 'FixtureAgent' } };
  const download = (fetchTarget, url = oldUrl, init = options) => fetchWithSourceSnapshot(fixture.env, url, init, fetchTarget, fixture.adapters.readSubscription);
  assert.equal((await download(async () => new Response('origin unavailable', { status: 530 }))).headers.get('X-Sub-Store-Source-Snapshot'), '2');
  assert.equal(await (await download(async () => { throw new Error('origin unreachable'); })).text(), first);
  for (const warning of ['proxies:\n- name: 使用的设备过多', Buffer.from('ss://fixture#' + encodeURIComponent('请复制新订阅链接重新导入更新')).toString('base64')]) {
    assert.equal(await (await download(async () => new Response(warning))).text(), first);
  }
  assert.equal(await (await download(async () => new Response(second))).text(), second);
  assert.equal((await download(async () => new Response('forbidden', { status: 403 }))).status, 403);
  assert.equal((await download(async () => new Response('upstream unavailable', { status: 503 }), newUrl)).status, 503);
  assert.equal((await download(async () => new Response('upstream unavailable', { status: 503 }), oldUrl, {})).status, 503);
});

test('an unfragmented collection request cannot select between sources sharing one wire URL and User-Agent', async () => {
  const { fetchWithSourceSnapshot } = await input;
  const alternate = 'Alternate';
  const firstUrl = oldUrl + '#noCache';
  const secondUrl = oldUrl + '#noFlow';
  const fixtures = new Map([[name, remoteFixture(name, firstUrl)], [alternate, remoteFixture(alternate, secondUrl)]]);
  for (const [source, url, content] of [[name, firstUrl, first], [alternate, secondUrl, second]]) {
    const fixture = fixtures.get(source);
    const { json: { data: policy } } = await requestSnapshot(fixture, null, source);
    assert.equal((await requestSnapshot(fixture, { content, expectedUrl: url, expectedRevision: policy.revision, url }, source)).status, 200);
  }
  const env = { SUB_STORE_SOURCE_SNAPSHOT_POLICIES: JSON.stringify([...fixtures.keys()].map(name => ({ name, minNodes: 1 }))),
    __readCloudSourceSnapshot: async source => fixtures.get(source).records() };
  const download = logicalUrl => fetchWithSourceSnapshot(env, oldUrl, { headers: { 'User-Agent': 'FixtureAgent' } },
    async () => new Response('limited', { status: 429 }), source => fixtures.get(source).adapters.readSubscription(), logicalUrl);
  const ambiguous = await download();
  assert.equal(ambiguous.status, 429);
  assert.equal(await ambiguous.text(), 'limited');
  assert.equal(await (await download(secondUrl)).text(), second);
});

test('raw local capture uses only the allowlisted subscription and commits the native normalized content', async () => {
  const { executeLocalSnapshotOperation } = await local;
  const env = { SUB_STORE_LOCAL_SNAPSHOT_POLICIES: '[{"name":"Local","minNodes":1}]' };
  let current = { name: 'Local', source: 'local', url: '', content: first, process: [] };
  const adapters = { readSubscription: async () => current,
    previewSubscription: async candidate => { const original = JSON.parse(candidate.content).proxies; return { original, processed: original }; },
    writeContent: async content => { current = { ...current, content }; } };
  const policy = await executeLocalSnapshotOperation(env, 'Local', null, adapters);
  const payload = { expectedRevision: policy.data.revision, content: '\n ' + second + '\n' };
  const validation = await executeLocalSnapshotOperation(env, 'Local', { ...payload, dryRun: true }, adapters);
  assert.equal(validation.data.status, 'dry_run');
  assert.equal(current.content, first);
  assert.equal((await executeLocalSnapshotOperation(env, 'Local', { ...payload, source: 'remote' }, adapters)).status, 400);
  const saved = await executeLocalSnapshotOperation(env, 'Local', payload, adapters);
  assert.equal(saved.data.contentHash, validation.data.contentHash);
  assert.equal(saved.data.status, 'updated');
  assert.equal(current.content, second);
});
