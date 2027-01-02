// Cloud Fusion publication v1.0.0.
// Subscription publication only. Change history: SubStore/CHANGELOG.md.
import {
  planCloudFusionPolicy, validateCloudFusionCandidateNames, validateCloudFusionContract,
} from './cloud-fusion-policy.mjs';

export const VERSION = '1.0.0';
export const FUSION_NAME = '融合机场';
const FUSION_FILE = 'Fusion';
const VERIFIED_PAIR = 'static:fusion:verified-pair:v1';
const LEGACY_REPLICA = 'static:fusion:clashmeta';
const PRIMARY_CONTRACT = 'static:fusion:contract:v1';
const RECOVERY_CONTRACT = 'static:fusion:recovery-contract:v1';
const MINIMUM_NODES = 150;
const MAX_BYTES = 5 * 1024 * 1024;
const REFRESH_MS = 6 * 60 * 60 * 1000;
const DIGEST = /^[a-f0-9]{64}$/;
const encoder = new TextEncoder();

class PublicationFailure extends Error {
  constructor(code, detail) {
    super(code);
    this.detail = detail;
  }
}
const reject = (code, detail) => { throw new PublicationFailure(code, detail); };
const selectedBy = (sub, collection) => collection?.subscriptions?.includes(sub?.name)
  || (Array.isArray(collection?.subscriptionTags) && Array.isArray(sub?.tag)
    && sub.tag.some(tag => collection.subscriptionTags.includes(tag)));

const serial = value => JSON.stringify(value, (_key, field) => field && typeof field === 'object' && !Array.isArray(field)
  ? Object.fromEntries(Object.entries(field).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
  : field);

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
}

export function cloudFusionInput(wrapped) {
  const outer = JSON.parse(wrapped);
  const config = JSON.parse(outer['sub-store']);
  const entries = config.collections.filter(collection => collection?.name === FUSION_NAME);
  const collection = entries.length === 1 ? entries[0] : undefined;
  const subs = config.subs.filter(sub => entries.some(entry => selectedBy(sub, entry)));
  return { outer, config, collection, subs, basis: serial([entries, subs, config.modules, config.files, config.settings]) };
}

export function disableLegacyFusionSync(wrapped) {
  const outer = JSON.parse(wrapped);
  const config = JSON.parse(outer['sub-store']);
  const enabled = config.artifacts?.filter(artifact => artifact?.name === FUSION_FILE && artifact.sync) ?? [];
  if (!enabled.length) return wrapped;
  for (const artifact of enabled) artifact.sync = false;
  outer['sub-store'] = JSON.stringify(config);
  return JSON.stringify(outer);
}

export function cloudFusionEnabled(env) {
  return env.SUB_STORE_FUSION_PUBLISH_ENABLED === true || env.SUB_STORE_FUSION_PUBLISH_ENABLED === 'true';
}

export function validateCloudFusionYaml(content, contract, parseYaml) {
  if (typeof content !== 'string' || content.length < 256 || encoder.encode(content).byteLength > MAX_BYTES
    || !/^\uFEFF?proxies:[ \t]*\r?\n/.test(content) || /<!doctype|<html/i.test(content)) reject('invalid_candidate');
  validateCloudFusionContract(contract);
  if (contract.minimumNodes < MINIMUM_NODES) reject('invalid_candidate');
  const parsed = parseYaml(content, { schema: 'core', uniqueKeys: true, maxAliasCount: 20 });
  if (!Array.isArray(parsed?.proxies) || parsed.proxies.length > 5000) reject('invalid_candidate');
  const names = new Set();
  for (const proxy of parsed.proxies) {
    if (!proxy || typeof proxy.name !== 'string' || !proxy.name.trim() || names.has(proxy.name)
      || /[\u0000-\u001f\u007f-\u009f]/u.test(proxy.name) || typeof proxy.type !== 'string' || !proxy.type.trim()
      || typeof proxy.server !== 'string' || !proxy.server.trim()
      || !Number.isInteger(proxy.port) || proxy.port < 1 || proxy.port > 65535) reject('invalid_candidate');
    names.add(proxy.name);
  }
  validateCloudFusionCandidateNames([...names], contract);
  return names.size;
}

function flowOf(value) {
  return typeof value === 'string' && value.length < 512 && /^[\w=; .-]+$/.test(value) ? value : undefined;
}

async function readLimited(response, limit, code) {
  if (!response.ok || !response.body || Number(response.headers.get('Content-Length')) > limit) reject(code);
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  let size = 0;
  const parts = [];
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > limit) reject(code);
      parts.push(decoder.decode(chunk.value, { stream: true }));
    }
    parts.push(decoder.decode());
    return parts.join('');
  } catch {
    void reader.cancel().catch(() => {});
    reject(code);
  } finally {
    reader.releaseLock();
  }
}

function gistTarget(raw) {
  const url = new URL(raw);
  const match = /^\/([\w-]+)\/([a-f0-9]{32})\/raw\/Fusion$/.exec(url.pathname);
  if (url.origin !== 'https://gist.githubusercontent.com' || url.username || url.password
    || url.search || url.hash || !match) reject('gist_configuration_invalid');
  return { id: match[2], rawPrefix: `/${match[1]}/${match[2]}/raw/` };
}

async function publishGist(raw, token, candidate, request, begin) {
  if (typeof token !== 'string' || !token.trim()) reject('gist_secret_unavailable');
  const { id, rawPrefix } = gistTarget(raw);
  const endpoint = 'https://api.github.com/gists/' + id;
  const headers = {
    'Authorization': 'Bearer ' + token,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2026-03-10',
    'User-Agent': 'Smart-Config-Kit-Fusion',
    'Cache-Control': 'no-cache',
  };
  const fetchGist = async (method, init = {}) => {
    try {
      return await request(endpoint, { method, headers, redirect: 'manual', signal: AbortSignal.timeout(15000), ...init });
    } catch { reject(method === 'PATCH' ? 'gist_write_unconfirmed' : 'gist_read_failed'); }
  };
  const readLatest = async () => {
    const response = await fetchGist('GET');
    let payload;
    try { payload = JSON.parse(await readLimited(response, 12 * 1024 * 1024, 'gist_read_failed')); }
    catch { reject('gist_read_failed'); }
    const file = payload?.files?.[FUSION_FILE];
    if (payload?.id !== id || file?.filename !== FUSION_FILE || typeof file.raw_url !== 'string'
      || typeof file.truncated !== 'boolean') reject('gist_file_unavailable');
    return file;
  };
  const readRevision = async file => {
    try {
      const url = new URL(file.raw_url);
      if (url.origin !== 'https://gist.githubusercontent.com' || url.username || url.password || url.search || url.hash
        || !url.pathname.startsWith(rawPrefix) || !/^[a-f0-9]{40,64}\/Fusion$/.test(url.pathname.slice(rawPrefix.length))) {
        reject('gist_readback_failed');
      }
      const response = await request(url.href, {
        headers: { 'Cache-Control': 'no-cache' }, redirect: 'manual', signal: AbortSignal.timeout(15000),
      });
      return await readLimited(response, MAX_BYTES, 'gist_readback_failed');
    } catch { reject('gist_readback_failed'); }
  };
  const before = await readLatest();
  const previousContent = before.truncated ? await readRevision(before) : before.content;
  const changed = candidate !== previousContent;
  if (changed) {
    await begin();
    const response = await fetchGist('PATCH', {
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ files: { [FUSION_FILE]: { content: candidate } } }),
    });
    if (!response.ok) reject('gist_write_unconfirmed');
    void response.body?.cancel().catch(() => {});
  }
  const readback = await readLatest();
  if ((!readback.truncated && readback.content !== candidate) || await readRevision(readback) !== candidate) {
    reject('gist_readback_failed');
  }
  if (!changed) await begin();
}

function workingConfig(input, plan) {
  const mirrors = new Set(plan.mirrorMemberNames);
  const members = new Set(plan.memberNames);
  const collection = { ...plan.collection, ignoreFailedRemoteSub: 'disabled' };
  const config = {
    ...input.config,
    collections: input.config.collections.map(entry => entry === input.collection ? collection : entry),
    subs: input.config.subs.map(sub => members.has(sub.name) ? {
      ...sub, ignoreFailedRemoteSub: mirrors.has(sub.name) ? 'fallbackQuiet' : 'disabled',
    } : sub),
  };
  return JSON.stringify({ ...input.outer, 'sub-store': JSON.stringify(config) });
}

async function nativeFailure(response, members) {
  const detail = { phase: 'native_generation', httpStatus: response.status };
  try {
    const native = new Response(response.body, { headers: response.headers });
    const error = JSON.parse(await readLimited(native, 64 * 1024, 'source_generation_failed'))?.error;
    if (['INTERNAL_SERVER_ERROR', 'RESOURCE_NOT_FOUND', 'NOT_FOUND', 'BAD_REQUEST'].includes(error?.code)) {
      detail.nativeCode = error.code;
    }
    if (typeof error?.details === 'string') {
      const reason = error.details;
      const memberNames = reason.match(/的子订阅 (.+?) 发生错误/u)?.[1].split(', ') ?? [];
      const sourceIndices = members.flatMap((name, index) =>
        memberNames.includes(name) || reason.includes('Failed to download ' + name + ' ') || reason.endsWith('Failed to download ' + name)
          ? [index + 1] : []);
      if (sourceIndices.length) detail.sourceIndices = sourceIndices;
      if (/脚本操作\s*执行失败|QuickJS/u.test(reason)) detail.reason = 'processor_failed';
      else if (sourceIndices.length || /子订阅.*发生错误|Failed to download/u.test(reason)) detail.reason = 'member_failed';
      else if (/超时|timed out/i.test(reason)) detail.reason = 'timeout';
    }
  } catch {
    // Preserve the confirmed native status for an unstructured failure.
  }
  return detail;
}

export function cloudFusionNativeError(error, phase) {
  const detail = { phase };
  if (['Error', 'TypeError', 'RangeError', 'SyntaxError', 'AbortError', 'TimeoutError', 'NetworkError', 'OperationError']
    .includes(error?.name)) detail.errorType = error.name;
  const message = typeof error?.message === 'string' ? error.message : '';
  const reasons = [
    ['cross_request_io', /cannot perform i\/o on behalf of a different request|cross.request.*(?:i\/o|context)/i],
    ['subrequest_limit', /(?:too many|limit(?: exceeded)?).*subrequests|subrequest.*(?:limit|exceeded)/i],
    ['memory_limit', /memory limit|out of memory|Array buffer allocation failed/i],
    ['cpu_limit', /cpu (?:time|limit)|exceeded cpu/i],
    ['timeout', /timed out|超时/i],
    ['dynamic_import_failed', /dynamic import|no such module|module not found|could not resolve/i],
    ['quickjs_failed', /quickjs|wasm|webassembly/i],
    ['worker_runtime_uninitialized', /failed to init|not initialized|not installed|未初始化/i],
    ['invalid_request', /invalid (?:url|request|header)|failed to parse URL|unsupported url/i],
    ['invalid_configuration', /unexpected token|invalid legacy Sub-Store data/i],
    ['network_failed', /(?:fetch|network|connection).*failed|failed to fetch/i],
  ];
  const reason = reasons.find(([, pattern]) => pattern.test(message));
  if (reason) detail.reason = reason[0];
  const stack = typeof error?.stack === 'string' ? error.stack : '';
  const frames = ['assertWrappedUserData', 'createRun', 'ensureSurgeGeoipInstalled', 'ensureSubStoreRuntimeLoaded',
    'setupGlobalsForSubStore$1', 'buildSubStoreRequest', 'executeSubStoreRequest', 'runSubStoreHttpForUser',
    'flushSubStoreRequestContext', 'buildResponseFromSubStoreResult'];
  detail.frames = frames.filter(frame => stack.includes('at ' + frame + ' '));
  return new PublicationFailure('source_generation_failed', detail);
}

function savedConfig(input, collection) {
  const config = { ...input.config, collections: input.config.collections.map(entry => entry === input.collection ? collection : entry) };
  return disableLegacyFusionSync(JSON.stringify({ ...input.outer, 'sub-store': JSON.stringify(config) }));
}

export async function runCloudFusionPublication({
  env, mode, wrapped, receipt, needsReconcile, parseYaml, generate, begin, save, gistRawUrl, request = fetch, now = Date.now,
}) {
  if (mode !== 'preview' && !cloudFusionEnabled(env)) return { status: 'disabled' };
  try {
    const input = cloudFusionInput(wrapped);
    if (!input.collection) reject('collection_unavailable');
    const beforeRevision = await sha256(input.basis);
    if (!needsReconcile && (mode === 'scheduled' || mode === 'change') && receipt?.revision === beforeRevision
      && now() - receipt.publishedAt < REFRESH_MS) return { status: 'current', ...receiptSummary(receipt) };
    const [pair, primary, recovery] = await Promise.all([
      env.SUB_STORE_DATA.get(VERIFIED_PAIR, 'json'),
      env.SUB_STORE_DATA.get(PRIMARY_CONTRACT, 'json'),
      env.SUB_STORE_DATA.get(RECOVERY_CONTRACT, 'json'),
    ]);
    const previousContracts = [receipt?.contract, pair?.contract, primary, recovery].filter(Boolean);
    let plan;
    try { plan = planCloudFusionPolicy({ collection: input.collection, subs: input.subs, previousContracts }); }
    catch { reject('invalid_membership'); }

    const name = encodeURIComponent(FUSION_NAME);
    let staged;
    try { staged = workingConfig(input, plan); }
    catch (error) { throw cloudFusionNativeError(error, 'native_configuration'); }
    let response;
    try {
      response = await generate(staged, `/download/collection/${name}/ClashMeta?noCache=true&ignoreFailedRemoteSub=disabled`);
    } catch (error) {
      throw error instanceof PublicationFailure ? error : cloudFusionNativeError(error, 'native_generation');
    }
    if (!response.ok) reject('source_generation_failed', await nativeFailure(response, plan.memberNames));
    const content = await readLimited(response, MAX_BYTES, 'source_generation_failed');
    let nodes;
    try { nodes = validateCloudFusionYaml(content, plan.contract, parseYaml); }
    catch { reject('invalid_candidate'); }
    const digest = await sha256(content);
    const flow = flowOf(response.headers.get('subscription-userinfo'));
    const data = { nodes, airports: plan.contract.requiredNamePrefixes.length, digest };
    if (mode === 'preview') return { status: 'validated', ...data };

    const saved = savedConfig(input, plan.collection);
    const revision = await sha256(cloudFusionInput(saved).basis);
    // The caller serializes publication with owner-state writes. One KV value
    // couples the verified bytes to their own contract at every read location.
    await publishGist(gistRawUrl, env.SUB_STORE_FUSION_GIST_TOKEN, content, request, async () => {
      try { await begin?.(); }
      catch { reject('owner_attempt_unconfirmed'); }
    });
    if (pair?.content !== content || pair?.sha256 !== digest || pair?.flow !== flow || serial(pair?.contract) !== serial(plan.contract)) {
      try {
        await env.SUB_STORE_DATA.put(VERIFIED_PAIR, JSON.stringify({ content, contract: plan.contract, sha256: digest, flow }));
      } catch { reject('replica_write_unconfirmed'); }
    }
    const result = { ...data, revision, publishedAt: now(), contract: plan.contract, flow };
    try { await save(saved, result); }
    catch { reject('owner_commit_unconfirmed'); }
    return { status: 'published', ...receiptSummary(result) };
  } catch (error) {
    return error instanceof PublicationFailure
      ? { status: 'retained', code: error.message, ...(error.detail && { detail: error.detail }) }
      : { status: 'retained', code: 'publication_unconfirmed' };
  }
}

export function receiptSummary(receipt) {
  if (!receipt) return {};
  const { nodes, airports, digest, publishedAt } = receipt;
  return { nodes, airports, digest, publishedAt };
}

export async function readCloudFusionDownload(request, env, parseYaml, cors = {}) {
  let pair;
  let source;
  try {
    pair = await env.SUB_STORE_DATA.get(VERIFIED_PAIR, 'json');
    validateCloudFusionYaml(pair?.content, pair?.contract, parseYaml);
    if (pair.sha256 !== undefined && (!DIGEST.test(pair.sha256) || await sha256(pair.content) !== pair.sha256)) reject('invalid_replica');
    source = 'verified-pair';
  } catch {
    try {
      const [content, recovery, primary] = await Promise.all([
        env.SUB_STORE_DATA.get(LEGACY_REPLICA),
        env.SUB_STORE_DATA.get(RECOVERY_CONTRACT, 'json'),
        env.SUB_STORE_DATA.get(PRIMARY_CONTRACT, 'json'),
      ]);
      validateCloudFusionYaml(content, recovery ?? primary, parseYaml);
      pair = { content };
      source = 'saved-replica';
    } catch {
      return json({ status: 'failed', message: 'Fusion publication and saved replica unavailable' }, 503, cors);
    }
  }
  const headers = new Headers({ ...cors, 'Content-Type': 'text/yaml; charset=utf-8', 'Cache-Control': 'no-store',
    'profile-update-interval': '6', 'X-SCKI-Source': source });
  const flow = flowOf(pair.flow);
  if (flow) headers.set('subscription-userinfo', flow);
  return new Response(request.method === 'HEAD' ? null : pair.content, { status: 200, headers });
}

function json(value, status = 200, headers = {}) {
  return new Response(JSON.stringify(value), { status, headers: { ...headers,
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function authorized(request, token) {
  const value = request.headers.get('Authorization') ?? '';
  if (typeof token !== 'string' || !DIGEST.test(token) || !/^Bearer [a-f0-9]{64}$/.test(value)) return false;
  let different = 0;
  for (let i = 0; i < token.length; i++) different |= token.charCodeAt(i) ^ value.charCodeAt(i + 7);
  return different === 0;
}

async function emptyRequestBody(request) {
  if (!request.body) return true;
  if (Number(request.headers.get('Content-Length')) > 0) return false;
  const reader = request.body.getReader();
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) return true;
      if (chunk.value.byteLength) {
        void reader.cancel().catch(() => {});
        return false;
      }
    }
  } catch {
    return false;
  } finally {
    reader.releaseLock();
  }
}

export async function routeCloudFusionRequest(request, env, operate) {
  const url = new URL(request.url);
  const match = /^\/api\/cloud-fusion\/(status|preview|publish)$/.exec(url.pathname);
  if (!match) return null;
  if (!authorized(request, env.SUB_STORE_FUSION_CONTROL_TOKEN)) return json({ status: 'unauthorized' }, 401);
  if (request.method !== (match[1] === 'status' ? 'GET' : 'POST')) return json({ status: 'method_not_allowed' }, 405);
  if (url.search || !await emptyRequestBody(request)) return json({ status: 'invalid_request' }, 400);
  try {
    const result = await operate(match[1]);
    return json(result, ['retained', 'disabled'].includes(result.status) ? 503 : 200);
  } catch {
    return json({ status: 'retained', code: 'publication_unconfirmed' }, 503);
  }
}
