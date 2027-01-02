// Verified source snapshot v1.1.0 — Build 2027-01-02.
// Browser captures are parsed and retained by the Cloudflare owner.
// Change history: SubStore/CHANGELOG.md.
import { realNodeCount, canonical, sha256, withoutCacheKey } from '../edge-extension/core.mjs';
export const VERSION = '1.1.0';

const MAX_BYTES = 4 * 1024 * 1024;
const TTL = 86400;
const CANDIDATE_WINDOW = 120000;
const errors = /设备.{0,12}(?:过多|超过|超限|上限|限制)|打开官网获取新订阅链接|请复制新订阅链接重新导入更新|请去官网获取新订阅链接/u;
const controls = /[\u0000-\u001f\u007f-\u009f]/u;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Cache-Control': 'no-store' };

function reply(data, status = 200) {
  return { response: new Response(JSON.stringify(status === 200 ? { status: 'success', data } : {
    status: 'failed', error: { code: status === 409 ? 'source_snapshot_conflict' : status === 413 ? 'source_snapshot_too_large' : status === 503 ? 'source_snapshot_unavailable' : 'source_snapshot_rejected' },
  }), { status, headers: { ...cors, 'Content-Type': 'application/json;charset=UTF-8' } }) };
}

function validName(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 100 && value.trim().length > 0
    && !controls.test(value) && !/[\\/]/u.test(value);
}

function checkedUrl(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value) || /[\s\u0000-\u001f\u007f-\u009f\\]/u.test(value)) throw new Error();
  const url = new URL(value);
  if (!url.hostname || url.username || url.password || /^https?:\/\/[^/?#]*@/i.test(value)) throw new Error();
  return url;
}

function identity(value) {
  checkedUrl(value);
  return withoutCacheKey(value);
}

function policies(env) {
  const value = JSON.parse(env?.SUB_STORE_SOURCE_SNAPSHOT_POLICIES || '[]');
  if (!Array.isArray(value)) throw new Error();
  const seen = new Set();
  for (const policy of value) {
    if (!policy || typeof policy !== 'object' || Array.isArray(policy) || Object.keys(policy).sort().join(',') !== 'minNodes,name'
      || !validName(policy.name) || !Number.isSafeInteger(policy.minNodes) || policy.minNodes <= 0 || seen.has(policy.name)) throw new Error();
    seen.add(policy.name);
  }
  return value;
}

function configuration(sub) {
  return canonical(Object.fromEntries(Object.entries(sub).filter(([key]) => !['url', 'noCache', 'ignoreFailedRemoteSub'].includes(key))));
}

const digest = sha256;

async function key(name, url) {
  return 'scki:source-snapshot:v1:' + await digest(name + '\n' + identity(url).split('#')[0]);
}

function validateNodes(original, minimum) {
  const supported = new Set(['ss', 'ssr', 'vmess', 'vless', 'trojan', 'hysteria', 'hysteria2', 'tuic', 'wireguard', 'socks5', 'http', 'snell', 'anytls', 'mieru', 'ssh']);
  if (!Array.isArray(original) || original.length < minimum || realNodeCount(original) !== original.length) throw new Error();
  for (const node of original) {
    if (!node || typeof node !== 'object' || Array.isArray(node) || typeof node.name !== 'string' || !node.name.trim() || controls.test(node.name)
      || errors.test(node.name) || !supported.has(node.type)) throw new Error();
  }
}

async function readBody(request) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return { status: 400 };
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return { status: 413 };
  let reader;
  try {
    reader = request.body?.getReader();
    if (!reader) return { status: 400 };
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const parts = []; let size = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { void reader.cancel().catch(() => {}); return { status: 413 }; }
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    const body = JSON.parse(parts.join(''));
    if (!body || typeof body !== 'object' || Array.isArray(body)) return { status: 400 };
    return { body };
  } catch { return { status: 400 }; }
  finally { reader?.releaseLock(); }
}

async function usableLegacy(record, policy, sub, logicalUrl) {
  if (!record || record.schemaVersion !== 1 || record.name !== policy.name || sub?.name !== policy.name || sub.source !== 'remote') return false;
  const now = Date.now();
  if (!Number.isSafeInteger(record.capturedAt) || !Number.isSafeInteger(record.expiresAt) || record.capturedAt > now
    || record.expiresAt !== record.capturedAt + TTL * 1000 || now >= record.expiresAt || typeof record.body !== 'string' || new TextEncoder().encode(record.body).byteLength > MAX_BYTES) return false;
  if (record.configHash !== await digest(configuration(sub)) || record.sha256 !== await digest(record.body)) return false;
  const normalized = identity(record.url);
  if (identity(logicalUrl) !== normalized) return false;
  const current = identity(sub.url);
  if (current !== normalized && (sub.url !== record.expectedUrl || now - record.capturedAt > CANDIDATE_WINDOW)) return false;
  const document = JSON.parse(record.body);
  if (!document || Object.keys(document).join(',') !== 'proxies') return false;
  validateNodes(document.proxies, policy.minNodes);
  return document.proxies.length === record.nodeCount;
}

export const cloudSourceStorageKey = name => 'scki-cloud-source-snapshot:' + name;
const NO_RECORDS = [];

function cloudCaptureBody(body) {
  return ['content,expectedRevision,expectedUrl,url', 'content,dryRun,expectedRevision,expectedUrl,url'].includes(Object.keys(body).sort().join(','))
    && (!Object.hasOwn(body, 'dryRun') || body.dryRun === true)
    && typeof body.expectedRevision === 'string' && /^[a-f0-9]{64}$/.test(body.expectedRevision)
    && typeof body.content === 'string' && body.content.trim().length > 0;
}

async function usableCloud(records, policy, sub, requestedUrl) {
  const ownUrl = identity(sub.url);
  if (identity(requestedUrl) !== ownUrl) return null;
  const record = records?.find(item => item?.url === ownUrl);
  if (!record || record.schemaVersion !== 2 || record.name !== policy.name || sub.name !== policy.name
    || !Number.isSafeInteger(record.capturedAt) || record.capturedAt <= 0 || record.capturedAt > Date.now()
    || typeof record.body !== 'string' || new TextEncoder().encode(record.body).byteLength > MAX_BYTES
    || record.configHash !== await digest(configuration(sub)) || record.sha256 !== await digest(record.body)) return null;
  const document = JSON.parse(record.body);
  if (!document || Object.keys(document).join(',') !== 'proxies') return null;
  validateNodes(document.proxies, policy.minNodes);
  return document.proxies.length === record.nodeCount ? record : null;
}

const cloudRevision = (sub, records) => digest([sub, records.map(record => [record.url, record.sha256])]);
const result = (status, data) => ({ status, data });
const cloudMetadata = record => ({ available: true, nodeCount: record.nodeCount, processedNodes: record.processedNodes,
  capturedAt: new Date(record.capturedAt).toISOString(), expiresAt: null, contentHash: record.sha256 });

/** Run under the owner queue; native preview cannot commit and only url may be patched. */
export async function executeCloudSourceOperation(env, name, body, adapters) {
  try {
    const policy = policies(env).find(item => item.name === name);
    if (!policy) return body === null ? result(200, { allowed: false }) : result(403);
    const sub = await adapters.readSubscription(name);
    if (sub?.name !== name || sub.source !== 'remote') return result(403);
    const records = await adapters.readRecords(name) || NO_RECORDS;
    const revision = await cloudRevision(sub, records);
    if (body === null) {
      const data = { allowed: true, capture: 'raw', minNodes: policy.minNodes, revision, available: false };
      if (typeof sub.ua === 'string' && sub.ua.trim()) data.userAgent = sub.ua;
      try {
        const active = await usableCloud(records, policy, sub, sub.url);
        if (active) Object.assign(data, cloudMetadata(active), { urlMatchesCurrent: true });
      } catch { /* A stored capture rejected by current validation is unavailable. */ }
      return result(200, data);
    }
    if (!cloudCaptureBody(body)) return result(400);
    if (body.expectedUrl !== sub.url || body.expectedRevision !== revision) return result(409);
    let record;
    try {
      const url = identity(body.url);
      // Override source selection only. Processors and all other settings come from the owner.
      const candidate = { ...sub, source: 'local', url: '', content: body.content, mergeSources: '', noCache: true, ignoreFailedRemoteSub: false };
      const preview = await adapters.previewSubscription(candidate);
      const original = preview.original.filter(node => !(typeof node?.name === 'string' &&
        /^(剩余流量|套餐到期)[:：]/.test(node.name) && realNodeCount([node]) === 0));
      validateNodes(original, policy.minNodes);
      const processedNodes = realNodeCount(preview.processed);
      if (!processedNodes) return result(400);
      const content = JSON.stringify({ proxies: original });
      if (new TextEncoder().encode(content).byteLength > MAX_BYTES) return result(413);
      record = { schemaVersion: 2, name, url, capturedAt: Date.now(), nodeCount: original.length, processedNodes,
        sha256: await digest(content), configHash: await digest(configuration(sub)), body: content };
    } catch { return result(400); }
    const metadata = cloudMetadata(record);
    if (body.dryRun === true) return result(200, { ...metadata, available: false, stored: false, status: 'dry_run', revision });

    const saved = records.find(item => item.url === record.url);
    if (body.url === sub.url && saved?.sha256 === record.sha256 && saved.processedNodes === record.processedNodes
      && await usableCloud(records, policy, sub, sub.url)) return result(200, { ...cloudMetadata(saved), stored: true, status: 'unchanged', revision });
    const nextRecords = [record, ...records.filter(item => item.url !== record.url)].slice(0, 2);
    const updated = { ...sub, url: body.url };
    if (!await adapters.commit(updated, nextRecords)) return result(409);
    const current = await adapters.readSubscription(name);
    const currentRecords = await adapters.readRecords(name);
    if (canonical(current) !== canonical(updated) || canonical(currentRecords) !== canonical(nextRecords)) return result(503);
    return result(200, { ...metadata, stored: true, status: 'updated', revision: await cloudRevision(current, currentRecords) });
  } catch { return result(503); }
}

/** The secret prefix authenticates the owner browser. Older clients may still
 * upload original preview nodes to their short-lived candidate cache.
 */
export async function routeSourceSnapshotRequest(request, env, readSubscription, operate) {
  const prefix = env?.SUB_STORE_EXTENSION_BACKEND_PATH;
  if (typeof prefix !== 'string' || !/^\/ext-[a-f0-9]{64}$/.test(prefix)) return null;
  const url = new URL(request.url);
  if (!url.pathname.startsWith(prefix + '/api/source-snapshot')) return null;
  const path = url.pathname.slice((prefix + '/api/source-snapshot/').length);
  let name;
  try { name = decodeURIComponent(path); } catch { return reply(null, 400); }
  if (url.search || !validName(name) || /%[a-f0-9]{2}/i.test(name) || !url.pathname.startsWith(prefix + '/api/source-snapshot/')) return reply(null, 400);
  if (request.method === 'OPTIONS') return { response: new Response(null, { status: 204, headers: cors }) };
  if (!['GET', 'POST'].includes(request.method)) return reply(null, 405);
  let allowed;
  try { allowed = policies(env).find(policy => policy.name === name); } catch { return reply(null, 503); }
  if (!allowed) return request.method === 'GET' ? reply({ allowed: false }) : reply(null, 403);
  const decoded = request.method === 'POST' ? await readBody(request) : null;
  if (decoded?.status) return reply(null, decoded.status);
  const body = decoded?.body;
  if (typeof operate === 'function' && (body === undefined || Object.hasOwn(body, 'content'))) {
    if (body && !cloudCaptureBody(body)) return reply(null, 400);
    if (request.signal.aborted) return reply(null, 408);
    try {
      const operation = await operate(name, body ?? null, request.signal);
      return reply(operation.data, operation.status);
    } catch { return reply(null, 503); }
  }
  if (typeof readSubscription !== 'function' || !env.SUB_STORE_DATA?.get || !env.SUB_STORE_DATA?.put) return reply(null, 503);
  let sub;
  try { sub = await readSubscription(name); } catch { return reply(null, 503); }
  if (!sub || typeof sub !== 'object') return reply(null, 503);
  if (sub.name !== name || sub.source !== 'remote') return reply(null, 403);
  if (request.method === 'GET') {
    const data = { allowed: true, minNodes: allowed.minNodes, ttlSeconds: TTL, available: false };
    try {
      const record = await env.SUB_STORE_DATA.get(await key(name, sub.url), 'json');
      if (await usableLegacy(record, allowed, sub, sub.url)) Object.assign(data, { available: true, nodeCount: record.nodeCount, capturedAt: new Date(record.capturedAt).toISOString(), expiresAt: new Date(record.expiresAt).toISOString(), urlMatchesCurrent: identity(record.url) === identity(sub.url) });
    } catch { return reply(null, 503); }
    return reply(data);
  }
  if (Object.keys(body).sort().join(',') !== 'expectedUrl,original,url') return reply(null, 400);
  if (body.expectedUrl !== sub.url) return reply(null, 409);
  let record;
  try {
    checkedUrl(body.expectedUrl); identity(body.url); validateNodes(body.original, allowed.minNodes);
    const content = JSON.stringify({ proxies: body.original });
    if (new TextEncoder().encode(content).byteLength > MAX_BYTES) return reply(null, 413);
    const capturedAt = Date.now();
    record = { schemaVersion: 1, name, url: body.url, expectedUrl: body.expectedUrl, capturedAt, expiresAt: capturedAt + TTL * 1000,
      nodeCount: body.original.length, sha256: await digest(content), configHash: await digest(configuration(sub)), body: content };
  } catch { return reply(null, 400); }
  try {
    const current = await readSubscription(name);
    if (!current || current.url !== body.expectedUrl || configuration(current) !== configuration(sub)) return reply(null, 409);
    await env.SUB_STORE_DATA.put(await key(name, body.url), JSON.stringify(record), { expirationTtl: TTL });
  } catch { return reply(null, 503); }
  return reply({ stored: true, nodeCount: record.nodeCount, capturedAt: new Date(record.capturedAt).toISOString(), expiresAt: new Date(record.expiresAt).toISOString(), sha256: record.sha256 });
}

async function isChallenge(response) {
  if (response.status !== 403) return false;
  if (response.headers.get('cf-mitigated')?.toLowerCase() === 'challenge') return true;
  if (!/^text\/html\b/i.test(response.headers.get('content-type') || '')) return false;
  const reader = response.clone().body?.getReader();
  if (!reader) return false;
  try {
    let size = 0; const parts = []; const decoder = new TextDecoder();
    while (size < 32768) {
      const { done, value } = await reader.read(); if (done) break;
      parts.push(decoder.decode(value.subarray(0, 32768 - size))); size += value.byteLength;
    }
    return /\/cdn-cgi\/challenge-platform\/|(?:cf-chl-|_cf_chl_opt)/i.test(parts.join(''));
  } finally { void reader.cancel().catch(() => {}); reader.releaseLock(); }
}

/** Some providers return a successful status for warning-only subscriptions. */
async function containsProviderWarning(response) {
  if (Number(response.headers.get('Content-Length')) > MAX_BYTES) return false;
  const reader = response.clone().body?.getReader();
  if (!reader) return false;
  const decoder = new TextDecoder();
  const parts = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES) return false;
      parts.push(decoder.decode(value, { stream: true }));
    }
    const text = parts.join('') + decoder.decode();
    const encoded = text.replace(/\s/g, '');
    let decoded = text;
    if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(encoded)) {
      try { decoded = decoder.decode(Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0))); }
      catch { /* The response was not a Base64 subscription. */ }
    }
    const decodedNames = decoded.replace(/(?:%[a-f0-9]{2})+/gi, part => {
      try { return decodeURIComponent(part); } catch { return part; }
    });
    return [text, decoded, decodedNames].some(value => errors.test(value));
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

/** Read the last verified cloud copy for transient origin failures. Read through
 * the active owner's storage accessor, without an RPC into its own queue.
 */
export async function fetchWithSourceSnapshot(env, url, init = {}, fetchTarget, readSubscription, logicalUrl) {
  let response, fetchError;
  try { response = await fetchTarget(url, init); } catch (error) { fetchError = error; }
  const readCloud = env?.__readCloudSourceSnapshot;
  const canRecover = String(init.method || 'GET').toUpperCase() === 'GET' && !init.signal?.aborted && typeof readSubscription === 'function';
  try {
    if (canRecover) {
      const challenge = response ? await isChallenge(response) : false;
      const cloudStore = typeof readCloud === 'function';
      const cloudFailure = cloudStore && (challenge || fetchError || response?.status === 429 || response?.status >= 500);
      const mayContainWarning = cloudStore && response?.status === 200;
      if (challenge || cloudFailure || mayContainWarning) {
        const wireUrl = checkedUrl(url).href.split('#')[0];
        const actualAgent = new Headers(init.headers).get('user-agent');
        const matches = [];
        for (const policy of policies(env)) {
          const sub = await readSubscription(policy.name);
          if (!sub || sub.source !== 'remote') continue;
          const requested = logicalUrl || sub.url;
          if (identity(requested).split('#')[0] !== wireUrl) continue;
          if (sub.ua && actualAgent !== sub.ua) continue;
          matches.push({ policy, sub, requested });
          if (!logicalUrl && matches.length > 1) break;
        }
        // A collection request leaves fragments off the wire. Storage availability cannot disambiguate its source.
        if (logicalUrl || matches.length === 1) {
          for (const { policy, sub, requested } of matches) {
            const cloudRecord = cloudFailure || mayContainWarning ? await usableCloud(await readCloud(policy.name), policy, sub, requested) : null;
            if (mayContainWarning && (!cloudRecord || !await containsProviderWarning(response))) continue;
            let record = cloudRecord;
            if (!record && challenge && env.SUB_STORE_DATA?.get) {
              const legacy = await env.SUB_STORE_DATA.get(await key(policy.name, requested), 'json');
              if (await usableLegacy(legacy, policy, sub, requested)) record = legacy;
            }
            if (record && !init.signal?.aborted) {
              void response?.body?.cancel().catch(() => {});
              return new Response(record.body, { status: 200, headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Cache-Control': 'no-store', 'X-Sub-Store-Source-Snapshot': cloudRecord ? '2' : '1' } });
            }
          }
        }
      }
    }
  } catch { /* An unusable snapshot cannot turn a failed origin into success. */ }
  if (fetchError) throw fetchError;
  return response;
}
