'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');

const previousPatcher = import('../../SubStore/scripts/patch-fusion-worker.mjs');
const patcher = import('../../SubStore/scripts/patch-fusion-membership-worker.mjs');
const guard = import('../../SubStore/scripts/fusion-publication-guard.mjs');
const primaryKey = 'static:fusion:contract:v1';
const recoveryKey = 'static:fusion:recovery-contract:v1';
const replicaKey = 'static:fusion:clashmeta';
const pairKey = 'static:fusion:verified-pair:v1';
const syncKey = 'scki:local-substore-sync:v1';

// The former patcher supplies the deployed validator and recovery-contract branch.
// This fixture retains the Worker handler structure and uses synthetic inputs only.
const predecessor = String.raw`const SCKI_FUSION_CACHE_KEY = "static:fusion:clashmeta";
const SCKI_SYNC_KEY = "scki:local-substore-sync:v1";
const SCKI_FUSION_GIST = "https://example.invalid/Fusion";
const cors = {};
function json(body, status) { return new Response(JSON.stringify(body), { status }); }

function sckiValidFusion(content) {
  if (typeof content !== "string" || content.length < 256 || content.length > 5 * 1024 * 1024 || !/^\uFEFF?proxies:\s*\n/.test(content) || /<!doctype|<html/i.test(content)) return false;
  try {
    const parsed = sckiYaml.parse(content, { schema: "core", uniqueKeys: true, maxAliasCount: 20 });
    if (!Array.isArray(parsed?.proxies) || !parsed.proxies.length || parsed.proxies.length > 5000) return false;
    const names = new Set();
    for (const proxy of parsed.proxies) {
      if (!proxy || typeof proxy.name !== "string" || !proxy.name.trim() || names.has(proxy.name) || typeof proxy.type !== "string" || !proxy.type || typeof proxy.server !== "string" || !proxy.server.trim() || !Number.isInteger(proxy.port) || proxy.port < 1 || proxy.port > 65535) return false;
      names.add(proxy.name);
    }
    return true;
  } catch { return false; }
}

async function sckiPublishedFusion(request, env2, receipt) {
  let content;
  let source = "gist";
  try {
    const response = await fetch(SCKI_FUSION_GIST, { headers: { "Cache-Control": "no-cache" }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("Fusion publication unavailable");
    content = await response.text();
    if (!sckiValidFusion(content)) throw new Error("Fusion publication invalid");
  } catch {
    try { content = await env2.SUB_STORE_DATA.get(SCKI_FUSION_CACHE_KEY); } catch { content = null; }
    if (!sckiValidFusion(content)) return json({ status: "failed", message: "Fusion publication and saved replica unavailable" }, 503);
    source = "saved-replica";
  }
  if (source === "gist") {
    try {
      const cached = await env2.SUB_STORE_DATA.get(SCKI_FUSION_CACHE_KEY);
      if (cached !== content) await env2.SUB_STORE_DATA.put(SCKI_FUSION_CACHE_KEY, content);
    } catch { console.warn("Fusion saved replica update unavailable"); }
  }
  const headers = new Headers({ ...cors, "Content-Type": "text/yaml; charset=utf-8", "Cache-Control": "no-store", "profile-update-interval": "6", "X-SCKI-Source": source });
  if (receipt?.revision) {
    headers.set("X-SCKI-Sync-Revision", receipt.revision);
    headers.set("X-SCKI-Synced-Subscriptions", String(receipt.subscriptions));
  }
  let manifest;
  try { manifest = await env2.SUB_STORE_DATA.get(SCKI_SYNC_KEY, "json"); } catch { console.warn("Fusion optional metadata unavailable"); }
  const flow = manifest?.subscriptionUserinfo;
  if (typeof flow === "string" && flow.length < 512 && /^[\w=; .-]+$/.test(flow)) headers.set("subscription-userinfo", flow);
  return new Response(request.method === "HEAD" ? null : content, { status: 200, headers });
}
`;

const deployedFixture = previousPatcher.then(({ patchFusionWorker }) => patchFusionWorker(predecessor));
const currentContract = { schemaVersion: 1, minimumNodes: 4, requiredNamePrefixes: ['Alpha-', 'Alpha-Long-'] };
const oldContract = { ...currentContract, requiredNamePrefixes: [...currentContract.requiredNamePrefixes, 'Retired-'] };
const currentNames = ['🇺🇸 Alpha-1', '🏳️ Alpha-Long-1', '🌐 Alpha-2', 'Alpha-Long-2'];
const oldNames = [...currentNames, 'Retired-1'];

function subscription(names, port = 443) {
  return 'proxies:\n' + JSON.stringify(names.map((name) => ({ name, type: 'ss', server: 'node.example.invalid', port })));
}

const currentBody = subscription(currentNames);
const oldBody = subscription(oldNames);
const serializePair = (contract, content) => JSON.stringify({ contract, content });

async function run({ upstream, primary = currentContract, recovery = currentContract, replica,
  pair, reject = [], method = 'GET', oldWorker = false } = {}) {
  const { patchFusionMembershipWorker } = await patcher;
  const { validateFusionPublication, validateFusionContract } = await guard;
  const base = await deployedFixture;
  const source = oldWorker ? base : patchFusionMembershipWorker(base);
  const stored = new Map([
    [primaryKey, JSON.stringify(primary)], [recoveryKey, JSON.stringify(recovery)],
    [replicaKey, replica], [pairKey, pair], [syncKey, JSON.stringify({ subscriptionUserinfo: 'upload=1; total=2' })],
  ]);
  const reads = [];
  const writes = [];
  const context = vm.createContext({
    validateFusionPublication, validateFusionContract, Response, Headers, AbortSignal, console,
    // The JSON array is a valid YAML flow value. Exercise the existing parser boundary.
    sckiYaml: { parse: (text) => ({ proxies: JSON.parse(text.slice(text.indexOf('\n') + 1)) }) },
    fetch: async () => {
      reads.push(['gist']);
      if (upstream instanceof Error) throw upstream;
      return new Response(upstream, { status: upstream == null ? 503 : 200 });
    },
  });
  vm.runInContext(source.replace(/^import .+;\r?\n/, ''), context);
  const env = { SUB_STORE_DATA: {
    async get(key, format = 'text') {
      reads.push([key, format]);
      if (reject.includes(key)) throw new Error('Synthetic KV read failure');
      const value = stored.get(key) ?? null;
      return format === 'json' && value !== null ? JSON.parse(value) : value;
    },
    async put(key, value) { writes.push([key, value]); },
  } };
  const receipt = { revision: 'example-revision', subscriptions: 2 };
  const response = await context.sckiPublishedFusion(new Request('https://example.invalid/download', { method }), env, receipt);
  return { response, reads, writes };
}

const primaryReads = [[primaryKey, 'json'], ['gist']];
const replicaReads = [...primaryReads, [recoveryKey, 'json'], [replicaKey, 'text']];
const pairReads = [...replicaReads, [pairKey, 'json']];
const metadataRead = [syncKey, 'json'];

test('Gist and valid saved replica preserve read order and existing cache writes', async () => {
  for (const replica of [currentBody, oldBody]) {
    const { response, reads, writes } = await run({ upstream: currentBody, replica });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('X-SCKI-Source'), 'gist');
    assert.equal(await response.text(), currentBody);
    assert.deepEqual(reads, [...primaryReads, [replicaKey, 'text'], metadataRead]);
    assert.deepEqual(writes, replica === currentBody ? [] : [[replicaKey, currentBody]]);
  }

  const { response, reads, writes } = await run({ recovery: null, replica: currentBody });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('X-SCKI-Source'), 'saved-replica');
  assert.equal(await response.text(), currentBody);
  assert.deepEqual(reads, [...replicaReads, metadataRead]);
  assert.deepEqual(writes, []);
});

test('a stale Gist with a retired prefix cannot overwrite the current saved replica', async () => {
  const setup = { upstream: oldBody, replica: currentBody };
  const old = await run({ ...setup, oldWorker: true });
  assert.equal(old.response.headers.get('X-SCKI-Source'), 'gist');
  assert.deepEqual(old.writes, [[replicaKey, oldBody]]);

  const current = await run(setup);
  assert.equal(current.response.headers.get('X-SCKI-Source'), 'saved-replica');
  assert.equal(await current.response.text(), currentBody);
  assert.deepEqual(current.reads, [...replicaReads, metadataRead]);
  assert.deepEqual(current.writes, []);
});

const nestedLegacy = { schemaVersion: 1, minimumNodes: 4, requiredNamePrefixes: ['Alpha-', 'Alpha-Long-Current-'] };
const nestedContract = { ...nestedLegacy, retiredNamePrefixes: ['Alpha-Long-'] };
const nestedNames = ['🇺🇸 Alpha-1', 'Alpha-2', '🌐 Alpha-Long-Current-1', 'Alpha-Long-Current-2'];
const nestedBody = subscription(nestedNames);
const nestedStale = subscription([...nestedNames, '🏳️ Alpha-Long-Retired-1']);

test('a retired longer prefix defeats its active ancestor but yields to a longer active prefix', async () => {
  const setup = { upstream: nestedStale, replica: nestedBody };
  const legacy = await run({ ...setup, primary: nestedLegacy, recovery: nestedLegacy });
  assert.equal(legacy.response.headers.get('X-SCKI-Source'), 'gist');
  assert.deepEqual(legacy.writes, [[replicaKey, nestedStale]]);

  const current = await run({ ...setup, primary: nestedContract, recovery: nestedContract });
  assert.equal(current.response.headers.get('X-SCKI-Source'), 'saved-replica');
  assert.equal(await current.response.text(), nestedBody);
  assert.deepEqual(current.writes, []);

  const accepted = await run({ primary: nestedContract, recovery: nestedContract, upstream: nestedBody, replica: nestedBody });
  assert.equal(accepted.response.headers.get('X-SCKI-Source'), 'gist');
  assert.deepEqual(accepted.writes, []);
});

test('legacy replica and verified pair each apply their own retirement policy', async () => {
  const recoverySetup = { primary: nestedLegacy, recovery: nestedContract, replica: nestedStale };
  const verified = await run({ ...recoverySetup, pair: serializePair(nestedContract, nestedBody) });
  assert.equal(verified.response.headers.get('X-SCKI-Source'), 'verified-pair');
  assert.equal(await verified.response.text(), nestedBody);
  assert.deepEqual(verified.reads, [...pairReads, metadataRead]);
  assert.deepEqual(verified.writes, []);

  const rejected = await run({ ...recoverySetup, pair: serializePair(nestedContract, nestedStale) });
  assert.equal(rejected.response.status, 503);
  assert.deepEqual(rejected.reads, pairReads);
  assert.deepEqual(rejected.writes, []);
});

test('malformed retirement lists fail closed in the primary and fallback contracts', async () => {
  const malformed = [null, {}, '', [], [' '], ['Alpha-Long-', 'Alpha-Long-'], ['Alpha-'], ['Unrelated-'], [1]];
  for (const retiredNamePrefixes of malformed) {
    const contract = { ...nestedLegacy, retiredNamePrefixes };
    const primary = await run({ primary: contract, upstream: nestedBody });
    assert.equal(primary.response.status, 503);
    assert.deepEqual(primary.reads, [[primaryKey, 'json']]);

    const fallback = await run({ primary: nestedLegacy, recovery: contract, replica: nestedBody,
      pair: serializePair(contract, nestedBody) });
    assert.equal(fallback.response.status, 503);
    assert.deepEqual(fallback.reads, pairReads);
    assert.deepEqual(fallback.writes, []);
  }
});

test('either mixed revision and an unavailable Gist can use the single verified pair', async () => {
  for (const [recovery, replica] of [[oldContract, currentBody], [currentContract, oldBody]]) {
    const setup = { upstream: new Error('Synthetic network failure'), recovery, replica, pair: serializePair(oldContract, oldBody) };
    if (recovery === oldContract) assert.equal((await run({ ...setup, oldWorker: true })).response.status, 503);
    const { response, reads, writes } = await run(setup);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('X-SCKI-Source'), 'verified-pair');
    assert.equal(await response.text(), oldBody);
    assert.deepEqual(reads, [...pairReads, metadataRead]);
    assert.deepEqual(writes, []);
  }

  const { response, reads, writes } = await run({ reject: [recoveryKey, replicaKey], method: 'HEAD',
    pair: serializePair(currentContract, currentBody) });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('X-SCKI-Source'), 'verified-pair');
  assert.equal(response.headers.get('X-SCKI-Sync-Revision'), 'example-revision');
  assert.equal(response.headers.get('subscription-userinfo'), 'upload=1; total=2');
  assert.equal(await response.text(), '');
  assert.deepEqual(reads, [...pairReads, metadataRead]);
  assert.deepEqual(writes, []);
});

test('pair fallback requires a valid contract, YAML, every longest prefix, and node labels', async () => {
  const invalidPairs = [
    undefined,
    '{',
    serializePair(null, currentBody),
    serializePair(currentContract, 'proxies:\ninvalid'),
    serializePair(currentContract, subscription(currentNames, 70000)),
    serializePair(currentContract, subscription(currentNames.slice(1))),
    serializePair(currentContract, subscription([...currentNames, currentNames[0]])),
    serializePair(currentContract, subscription([...currentNames, 'Alpha-使用的设备过多'])),
    serializePair(currentContract, oldBody),
    serializePair(currentContract, subscription(currentNames.map((name) => name.replace(/Alpha-([12])$/, 'Alpha-Long-alias-$1')))),
    serializePair(currentContract, subscription([...currentNames, 'Alpha-'])),
  ];
  for (const pair of invalidPairs) {
    const { response, reads, writes } = await run({ pair });
    assert.equal(response.status, 503);
    assert.deepEqual(reads, pairReads);
    assert.deepEqual(writes, []);
  }
  const unavailable = await run({ pair: serializePair(currentContract, currentBody), reject: [pairKey] });
  assert.equal(unavailable.response.status, 503);
  assert.deepEqual(unavailable.reads, pairReads);

  const missingPrimary = await run({ primary: null, upstream: currentBody, pair: serializePair(currentContract, currentBody) });
  assert.equal(missingPrimary.response.status, 503);
  assert.deepEqual(missingPrimary.reads, [[primaryKey, 'json']]);
});

test('source patch preserves LF and CRLF and rejects changed, ambiguous, or already patched baselines', async () => {
  const { patchFusionMembershipWorker } = await patcher;
  const base = await deployedFixture;
  const patched = patchFusionMembershipWorker(base);
  const prefix = '// unrelated before\n';
  const suffix = '\n// unrelated after\n';
  const crlf = (value) => value.replaceAll('\n', '\r\n');
  assert.equal(patchFusionMembershipWorker(crlf(prefix + base + suffix)), crlf(prefix + patched + suffix));
  assert.equal(patchFusionMembershipWorker(prefix + base + suffix), prefix + patched + suffix);
  assert.throws(() => patchFusionMembershipWorker(patched), /already patched/);
  for (const changed of [base + base, predecessor, base.replace('maxAliasCount: 20', 'maxAliasCount: 21'),
    base.replace('validateFusionContract(contract);', 'validateFusionContract(other);'),
    base.replace('recoveryContract ??= contract;', 'recoveryContract = contract;'), `${base}\nsckiValidFusion(other, contract);`]) {
    assert.throws(() => patchFusionMembershipWorker(changed), /unsupported|ambiguous/i);
  }
  assert.throws(() => patchFusionMembershipWorker(null), /nonempty string/);
});
