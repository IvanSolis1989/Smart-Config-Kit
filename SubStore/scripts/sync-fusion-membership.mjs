// Fusion membership synchronization v1.0.0. Change history: SubStore/CHANGELOG.md.
import { createHash } from 'node:crypto';
import { isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { buildFusionContract, updateFusionOperator, validateCandidateNames } from './fusion-membership.mjs';
import { validateFusionContract, validateFusionPublication } from './fusion-publication-guard.mjs';
import flow from './local/merge-subscription-userinfo.js';

export const VERSION = '1.0.0';

const keys = {
  primary: 'static:fusion:contract:v1',
  recovery: 'static:fusion:recovery-contract:v1',
  replica: 'static:fusion:clashmeta',
  pair: 'static:fusion:verified-pair:v1',
  snapshot: 'scki:local-substore-sync:v1',
};
const minimumNodes = 150;
const propagationMs = 90_000;
const check = (condition, code) => {
  if (!condition) throw new SyncError(code);
};
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const digest = (value) => createHash('sha256').update(value).digest('hex');

class SyncError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

function readJson(text) {
  try { return JSON.parse(text); }
  catch { return null; }
}

function validContract(contract) {
  if (!record(contract)) return null;
  const { retiredNamePrefixes, ...base } = contract;
  try { validateFusionContract(base); }
  catch { return null; }
  if (Object.hasOwn(contract, 'retiredNamePrefixes') && (!Array.isArray(retiredNamePrefixes) || !retiredNamePrefixes.length
    || new Set(retiredNamePrefixes).size !== retiredNamePrefixes.length
    || !retiredNamePrefixes.every((retired) => typeof retired === 'string' && retired.trim()
      && base.requiredNamePrefixes.some((active) => active.length < retired.length && retired.startsWith(active))
      && !base.requiredNamePrefixes.includes(retired)))) return null;
  return contract;
}

function readPublication(text, parseDocument) {
  if (typeof text !== 'string' || text.length < 256 || Buffer.byteLength(text) > 5 * 1024 * 1024
    || !/^\uFEFF?proxies:\s*\n/u.test(text) || /<!doctype|<html/i.test(text)) return null;

  try {
    const yaml = parseDocument(text, { schema: 'core', uniqueKeys: true, strict: true, prettyErrors: false });
    if (yaml.errors.length || yaml.warnings.length) return null;
    const { proxies } = yaml.toJS({ maxAliasCount: 20 });
    if (!Array.isArray(proxies) || proxies.length === 0 || proxies.length > 5000) return null;

    const names = new Set();
    const normalizedNames = [];
    for (const proxy of proxies) {
      if (!record(proxy) || typeof proxy.name !== 'string' || !proxy.name.trim() || names.has(proxy.name)
        || typeof proxy.type !== 'string' || !proxy.type.trim() || typeof proxy.server !== 'string' || !proxy.server.trim()
        || !Number.isInteger(proxy.port) || proxy.port < 1 || proxy.port > 65535) return null;
      names.add(proxy.name);
      normalizedNames.push(proxy.name.replace(/^(?:\p{Regional_Indicator}{2}|🏳\uFE0F?|🌐)\s+/u, ''));
    }
    return { text, proxies, normalizedNames };
  } catch {
    // Parser errors may carry the full secret-bearing input.
    return null;
  }
}

function accepts(publication, contract, exact = false) {
  if (!publication || !contract) return false;
  const { retiredNamePrefixes, ...base } = contract;
  try {
    if (exact) validateCandidateNames(publication.normalizedNames, base);
    else validateFusionPublication({ proxies: publication.normalizedNames.map((name) => ({ name })) }, base);
    if (!retiredNamePrefixes) return true;
    const retired = new Set(retiredNamePrefixes);
    const prefixes = [...base.requiredNamePrefixes, ...retiredNamePrefixes].sort((a, b) => b.length - a.length);
    return publication.normalizedNames.every((name) => !retired.has(prefixes.find((prefix) => name.startsWith(prefix))));
  } catch {
    return false;
  }
}

function stableProxyIdentities({ proxies, normalizedNames }, prefixes) {
  return proxies.map(({ name: _name, 'client-fingerprint': _fingerprint, ...connection }, index) => {
    const prefix = prefixes.find((candidate) => normalizedNames[index].startsWith(candidate));
    // Sub-Store processors can vary display names and client fingerprints per request.
    // Keep destination, authentication and transport fields, including nested ones.
    const canonical = JSON.stringify([prefix, connection], (_key, value) => record(value)
      ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]))
      : value);
    return digest(canonical);
  }).sort();
}

function selectedSubscriptions(collection, subs) {
  const names = new Set(flow.expandCollectionSubscriptions(collection, subs));
  return subs.filter((sub) => names.has(sub.name));
}

function withoutProxy({ proxy: _proxy, ...cloudCopy }) {
  return cloudCopy;
}

function collectionConfig({ subUserinfo: _runtimeFlow, ...config }) {
  return config;
}

function planSync(local, cloud, replica, pair, pairedPublication) {
  const primary = validContract(readJson(cloud.primary));
  const recovery = validContract(readJson(cloud.recovery));
  const pairedContract = validContract(pair?.contract);
  const envelope = readJson(cloud.snapshot);
  const previous = readJson(envelope?.data);
  check(primary && envelope?.schemaVersion === 1 && typeof envelope.data === 'string'
    && envelope.revision === digest(envelope.data) && Array.isArray(previous?.subs) && Array.isArray(previous.collections)
    && previous.subs.every(record) && previous.collections.every(record), 'invalid_cloud_state');

  const floor = Math.max(minimumNodes, primary.minimumNodes, recovery?.minimumNodes ?? 0, pairedContract?.minimumNodes ?? 0);
  let localContract;
  let updatedCollection;
  let selected;
  try {
    localContract = buildFusionContract(local.collection, local.subs, floor);
    updatedCollection = updateFusionOperator(local.collection, local.subs, floor);
    selected = selectedSubscriptions(local.collection, local.subs);
  } catch {
    throw new SyncError('invalid_local_policy');
  }
  const activePrefixes = localContract.requiredNamePrefixes;
  const previousPrefixes = [...new Set([primary, recovery, pairedContract]
    .flatMap((policy) => [...(policy?.requiredNamePrefixes ?? []), ...(policy?.retiredNamePrefixes ?? [])]))];
  const retiredNamePrefixes = previousPrefixes.filter((previous) => !activePrefixes.includes(previous)
    && activePrefixes.some((active) => previous.startsWith(active))).sort();
  // The local Script Operator uses the original three-field contract.
  const contract = retiredNamePrefixes.length ? { ...localContract, retiredNamePrefixes } : localContract;
  const publishedCollection = previous.collections.find(({ name }) => name === local.collection.name);
  const previousReferences = publishedCollection?.subscriptions ?? [];
  check(Array.isArray(previousReferences) && previousReferences.every((name) => typeof name === 'string'), 'invalid_cloud_state');
  const oldMembers = publishedCollection ? flow.expandCollectionSubscriptions(publishedCollection, previous.subs) : [];
  const memberNames = selected.map(({ name }) => name).sort();
  const previousMembers = [...new Set(oldMembers)].sort();
  const snapshot = { subs: selected.map(withoutProxy), collections: [withoutProxy(updatedCollection)], settings: {}, artifacts: [] };
  const membershipChanged = !isDeepStrictEqual(memberNames, previousMembers);
  const primaryChanged = !isDeepStrictEqual(primary, contract);
  const recoveryChanged = !isDeepStrictEqual(recovery, contract);
  const replicaValid = accepts(replica, contract, true);
  const pairUsable = accepts(pairedPublication, pairedContract, true) && pairedContract.minimumNodes >= floor;
  const pairCurrent = pairUsable && isDeepStrictEqual(pairedContract, contract);
  // Use prior labels too, so a retired longer prefix cannot masquerade as a shorter active one.
  const verificationPrefixes = [...new Set([...activePrefixes, ...previousPrefixes])].sort((a, b) => b.length - a.length);
  const compareSnapshot = (data) => ({ ...data, collections: data.collections.map((item) =>
    item.name === local.collection.name ? collectionConfig(item) : item) });

  return {
    contract, primary, recovery, memberNames, updatedCollection, snapshot, envelope, verificationPrefixes,
    processChanged: !isDeepStrictEqual(local.collection.process, updatedCollection.process),
    snapshotChanged: !isDeepStrictEqual(compareSnapshot(previous), compareSnapshot(snapshot)),
    membershipChanged, primaryChanged, recoveryChanged, replicaValid, pairUsable, pairCurrent,
  };
}

function sameGist(target, published, artifact) {
  try {
    const existing = new URL(published);
    const segments = existing.pathname.split('/').slice(1);
    if (segments.length === 5 && /^[a-f0-9]{40}$/iu.test(segments[3])) segments.splice(3, 1);
    return existing.origin === target.origin && !existing.username && !existing.password && !existing.search && !existing.hash
      && segments.length === 4 && decodeURIComponent(segments[3]) === artifact
      && `/${segments.join('/')}` === target.pathname;
  } catch {
    return false;
  }
}

export async function syncFusionMembership({ mode, request, parseDocument, localUrl, collection, artifact, gistUrl, kvBase, now = Date.now }) {
  check(mode === '--check' || mode === '--apply', 'invalid_arguments');
  const collectionPath = '/api/collection/' + encodeURIComponent(collection);
  const artifactPath = '/api/artifact/' + encodeURIComponent(artifact);
  const gist = new URL(gistUrl);
  const localEndpoint = (path) => new URL(path, localUrl);
  const kvEndpoint = (key) => new URL(encodeURIComponent(keys[key]), kvBase);
  const noCache = { 'Cache-Control': 'no-cache' };

  async function send(url, options, code) {
    try { return await request(url, options); }
    catch { throw new SyncError(code); }
  }

  async function readText(response, code) {
    check(response?.ok, code);
    try { return await response.text(); }
    catch { throw new SyncError(code); }
  }

  async function localApi(path, method = 'GET', data) {
    const headers = { ...noCache, Accept: 'application/json' };
    if (data !== undefined) headers['Content-Type'] = 'application/json';
    const response = await send(localEndpoint(path), { method, headers, body: JSON.stringify(data) }, 'local_unavailable');
    const result = readJson(await readText(response, 'local_unavailable'));
    check(result?.status === 'success' && Object.hasOwn(result, 'data'), 'local_invalid');
    return result.data;
  }

  async function readLocal() {
    const [currentCollection, subs] = await Promise.all([localApi(collectionPath), localApi('/api/subs')]);
    check(currentCollection?.name === collection && Array.isArray(subs), 'local_invalid');
    return { collection: currentCollection, subs };
  }

  async function readKv(key) {
    const response = await send(kvEndpoint(key), { method: 'GET', headers: noCache }, 'kv_unavailable');
    if (response?.status === 404) return null;
    return readText(response, 'kv_unavailable');
  }

  async function readCloud() {
    const entries = await Promise.all(Object.keys(keys).map(async (key) => [key, await readKv(key)]));
    return Object.fromEntries(entries);
  }

  async function readGist() {
    const response = await send(gist, { method: 'GET', headers: noCache }, 'gist_unavailable');
    if (response?.status === 404 || response?.status === 410) return null;
    return readText(response, 'gist_unavailable');
  }

  const [local, cloud] = await Promise.all([readLocal(), readCloud()]);
  const pair = readJson(cloud.pair);
  const replica = readPublication(cloud.replica, parseDocument);
  const plan = planSync(local, cloud, replica, pair, readPublication(pair?.content, parseDocument));
  const publicationChanged = plan.primaryChanged || plan.recoveryChanged || !plan.replicaValid || plan.membershipChanged;
  if (!plan.processChanged && !plan.snapshotChanged && !publicationChanged && plan.pairCurrent) return { status: 'unchanged' };
  if (mode === '--check') return { status: 'changes_required' };

  const membershipSet = new Set(plan.memberNames);
  const comparableSubs = (subs) => subs.filter((sub) => membershipSet.has(sub?.name));
  function assertLocal(current, expectedCollection = local.collection) {
    // Include tags and explicit references, so a newly tagged item cannot escape the comparison.
    const currentMembers = selectedSubscriptions(current.collection, current.subs).map(({ name }) => name).sort();
    check(isDeepStrictEqual(collectionConfig(current.collection), collectionConfig(expectedCollection))
      && isDeepStrictEqual(currentMembers, plan.memberNames)
      && isDeepStrictEqual(comparableSubs(current.subs), comparableSubs(local.subs)), 'concurrent_change');
  }

  async function assertBasis(expectedGist, expectedArtifact) {
    const [currentLocal, currentCloud, currentGist, currentArtifact] = await Promise.all([
      readLocal(), readCloud(),
      expectedGist === undefined ? undefined : readGist(),
      expectedArtifact === undefined ? undefined : localApi(artifactPath),
    ]);
    assertLocal(currentLocal);
    check(currentGist === expectedGist && isDeepStrictEqual(currentArtifact, expectedArtifact), 'concurrent_change');
    // The existing Worker can populate the same verified public body between these reads.
    if (typeof expectedGist === 'string' && currentCloud.replica === expectedGist) cloud.replica = expectedGist;
    check(isDeepStrictEqual(currentCloud, cloud), 'concurrent_change');
    local.collection = currentLocal.collection;
  }

  async function writeKv(key, valueOrBuild, expectedGist) {
    await assertBasis(expectedGist);
    const value = typeof valueOrBuild === 'function' ? valueOrBuild() : valueOrBuild;
    if (cloud[key] === value) return;
    const response = await send(kvEndpoint(key), {
      method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: value,
    }, 'kv_unavailable');
    check(readJson(await readText(response, 'kv_unavailable'))?.success === true, 'kv_write_unverified');
    check(await readKv(key) === value, 'kv_write_unverified');
    cloud[key] = value;
  }

  if (plan.processChanged) {
    await assertBasis();
    assertLocal(await readLocal());
    await localApi(collectionPath, 'PATCH', { process: plan.updatedCollection.process });
    const saved = await readLocal();
    check(isDeepStrictEqual(saved.collection.process, plan.updatedCollection.process), 'local_patch_unverified');
    assertLocal(saved, plan.updatedCollection);
    local.collection = saved.collection;
  }

  let expectedGist;
  const pairValue = (contract, content) => JSON.stringify({ contract, content });
  if (!publicationChanged && !plan.pairCurrent) await writeKv('pair', pairValue(plan.contract, cloud.replica));
  const repairFromPair = publicationChanged && plan.pairCurrent && !plan.membershipChanged && !plan.primaryChanged;
  if (repairFromPair) {
    if (!plan.replicaValid) await writeKv('replica', pair.content);
    if (plan.recoveryChanged) await writeKv('recovery', JSON.stringify(plan.contract));
  } else if (publicationChanged) {
    if (!plan.pairUsable) {
      const legacyContract = { ...(plan.recovery ?? plan.primary), minimumNodes: plan.contract.minimumNodes };
      if (accepts(replica, legacyContract, true)) {
        // Keep the legacy artifact during migration. A subsequent run can write the next pair.
        await writeKv('pair', pairValue(legacyContract, replica.text));
        return { status: 'pending_gist' };
      }
    }
    let gistText = await readGist();
    let publication = readPublication(gistText, parseDocument);
    const verifyMembership = plan.membershipChanged || plan.primaryChanged;

    if (!accepts(publication, plan.contract, true) || verifyMembership) {
      const currentArtifact = await localApi(artifactPath);
      check(currentArtifact?.name === artifact && currentArtifact.source === collection && currentArtifact.type === 'collection'
        && currentArtifact.platform === 'ClashMeta' && currentArtifact.upload !== false
        && sameGist(gist, currentArtifact.url, artifact), 'artifact_mismatch');

      const preview = localEndpoint('/download/collection/' + encodeURIComponent(collection) + '/ClashMeta');
      if (currentArtifact.includeUnsupportedProxy) preview.searchParams.set('includeUnsupportedProxy', 'true');
      if (currentArtifact.prettyYaml) preview.searchParams.set('prettyYaml', 'true');
      preview.searchParams.set('noFlow', 'true');
      const response = await send(preview, { method: 'GET', headers: noCache }, 'local_unavailable');
      if (!response?.ok) return { status: 'pending_candidate' };
      const candidate = readPublication(await readText(response, 'local_unavailable'), parseDocument);
      if (!accepts(candidate, plan.contract, true)) return { status: 'pending_candidate' };
      const identities = stableProxyIdentities(candidate, plan.verificationPrefixes);
      const matchesPreview = (body) => accepts(body, plan.contract, true)
        && isDeepStrictEqual(stableProxyIdentities(body, plan.verificationPrefixes), identities);

      if (!matchesPreview(publication)) {
        // A successful native upload can precede visibility of its raw URL.
        const elapsed = now() - currentArtifact.updated;
        if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < propagationMs) return { status: 'pending_gist' };

        const oldGistContract = { ...plan.primary, minimumNodes: plan.contract.minimumNodes };
        if (!plan.pairUsable && accepts(publication, oldGistContract, true)) {
          // Retain the existing Gist as an atomic fallback before native publication changes it.
          await writeKv('pair', pairValue(oldGistContract, gistText), gistText);
          return { status: 'pending_gist' };
        }

        await assertBasis(gistText, currentArtifact);
        const publishedArtifact = await localApi('/api/sync/artifact/' + encodeURIComponent(artifact));
        check(publishedArtifact?.name === artifact && sameGist(gist, publishedArtifact.url, artifact), 'publication_unverified');
        gistText = await readGist();
        publication = readPublication(gistText, parseDocument);
        if (verifyMembership ? !matchesPreview(publication) : !accepts(publication, plan.contract, true)) return { status: 'pending_gist' };
      }
    }

    expectedGist = gistText;
    const contractText = JSON.stringify(plan.contract);
    // A single KV value keeps the contract and its verified body usable through separately visible legacy writes.
    if (!plan.pairCurrent || plan.primaryChanged || plan.membershipChanged) await writeKv('pair', pairValue(plan.contract, expectedGist), expectedGist);
    if (plan.primaryChanged) await writeKv('primary', contractText, expectedGist);
    if (plan.primaryChanged || plan.membershipChanged || !plan.replicaValid) await writeKv('replica', expectedGist, expectedGist);
    if (plan.recoveryChanged) await writeKv('recovery', contractText, expectedGist);
  }

  if (plan.snapshotChanged) {
    await writeKv('snapshot', () => {
      const data = JSON.stringify({ ...plan.snapshot, collections: [withoutProxy(local.collection)] });
      return JSON.stringify({ ...plan.envelope, data, revision: digest(data), generatedAt: new Date(now()).toISOString() });
    }, expectedGist);
  }
  return { status: 'updated' };
}

async function runCli() {
  const [, , mode, ...unexpected] = process.argv;
  check(unexpected.length === 0 && (mode === '--check' || mode === '--apply'), 'invalid_arguments');
  const env = process.env;
  let config;
  try {
    const localUrl = new URL(env.FUSION_LOCAL_URL ?? 'http://127.0.0.1:38324');
    const gistUrl = new URL(env.FUSION_GIST_URL);
    const kvBase = new URL(env.FUSION_KV_BASE);
    const collection = env.FUSION_COLLECTION ?? '融合机场';
    const artifact = env.FUSION_ARTIFACT ?? 'Fusion';
    check(localUrl.protocol === 'http:' && localUrl.hostname === '127.0.0.1' && localUrl.port && localUrl.pathname === '/'
      && gistUrl.origin === 'https://gist.githubusercontent.com' && sameGist(gistUrl, gistUrl, artifact)
      && kvBase.origin === 'https://api.cloudflare.com' && /\/values\/$/u.test(kvBase.pathname)
      && [localUrl, gistUrl, kvBase].every((url) => !url.username && !url.password && !url.search && !url.hash)
      && [collection, artifact].every((name) => name.trim() && name !== '.' && name !== '..' && !/[\/\\\u0000-\u001f]/u.test(name))
      && isAbsolute(env.FUSION_YAML_MODULE ?? '') && isAbsolute(env.FUSION_TRANSPORT_MODULE ?? ''), 'invalid_configuration');
    const [transport, yaml] = await Promise.all([
      import(pathToFileURL(env.FUSION_TRANSPORT_MODULE).href),
      import(pathToFileURL(env.FUSION_YAML_MODULE).href),
    ]);
    const parseDocument = yaml.parseDocument ?? yaml.default?.parseDocument;
    check(typeof transport.request === 'function' && typeof parseDocument === 'function', 'invalid_configuration');
    config = { request: transport.request, parseDocument, localUrl, collection, artifact, gistUrl, kvBase };
  } catch {
    throw new SyncError('invalid_configuration');
  }

  const result = await syncFusionMembership({ mode, ...config });
  console.log(JSON.stringify(result));
  if (result.status === 'pending_candidate' || result.status === 'pending_gist') process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await runCli(); }
  catch (error) {
    console.error(JSON.stringify({ status: 'error', code: error instanceof SyncError ? error.code : 'unexpected_failure' }));
    process.exitCode = 1;
  }
}
