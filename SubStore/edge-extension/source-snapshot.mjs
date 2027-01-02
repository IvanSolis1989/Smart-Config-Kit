// Restricted source snapshots v1.9.0. Browser responses stay in memory before submission to the configured target.
import { SubStoreClient, SyncError, candidateURL, mergeURL, realNodeCount, canonical, sha256 } from './core.mjs';
import { chooseSubscription } from './auto-match.mjs';
import { permissionPattern } from './site-access.mjs';

const MAX_BYTES = 4 * 1024 * 1024;
const USER_AGENT_RULE = 1;
const fingerprint = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);

export function browserSourceOrigin(value, backendUrl) {
  const url = candidateURL(value), host = url.hostname.replace(/\.$/, '');
  // Refuse local services, local network literals, and the management host.
  if (!host.includes('.') || /(?:^|\.)(localhost|local|internal|home\.arpa)$/i.test(host) ||
      /^(?:0\.|10\.|127\.|169\.254\.|172\.(?:1[6-9]|2[0-9]|3[01])\.|192\.168\.|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|22[4-9]\.|2[3-5]\d\.)/.test(host) ||
      host === new URL(backendUrl).hostname.replace(/\.$/, '')) throw new SyncError('source_url_unsupported');
  return url.origin;
}

export async function captureBrowserSource({ candidateUrl, backendUrl, userAgent, chromeApi, checkpoint,
  beforeFetch = async () => {}, fetcher = fetch }) {
  const origin = browserSourceOrigin(candidateUrl, backendUrl), url = candidateURL(candidateUrl);
  if (userAgent !== undefined && (typeof userAgent !== 'string' || !userAgent.trim() ||
      userAgent.length > 512 || /[^\x20-\x7e]/.test(userAgent))) throw new SyncError('source_snapshot_policy_invalid');
  const permissions = { origins: [permissionPattern(origin)] };
  await checkpoint();
  if (!await chromeApi.permissions.contains(permissions)) throw new SyncError('source_permission_required');
  url.hash = '';
  let userAgentRuleInstalled = false;
  try {
    if (userAgent) {
      // Chromium strips a fetch-supplied User-Agent. Limit the replacement to the extension's own GET at this origin.
      await chromeApi.declarativeNetRequest.updateSessionRules({ removeRuleIds: [USER_AGENT_RULE], addRules: [{
        id: USER_AGENT_RULE, priority: 1,
        action: { type: 'modifyHeaders', requestHeaders: [{ header: 'User-Agent', operation: 'set', value: userAgent }] },
        condition: { initiatorDomains: [chromeApi.runtime.id], urlFilter: '|' + origin + '/',
          requestMethods: ['get'], resourceTypes: ['xmlhttprequest'] },
      }] });
      userAgentRuleInstalled = true;
    }
    await checkpoint();
    if (!await chromeApi.permissions.contains(permissions)) throw new SyncError('source_permission_required');
    await beforeFetch();
    await checkpoint();
    const response = await fetcher(url.href, { method: 'GET', credentials: 'omit', redirect: 'error', cache: 'no-store',
      referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(25000) });
    if (!response.ok || response.redirected || !response.body) throw new SyncError('source_fetch_failed');
    if (Number(response.headers.get('Content-Length')) > MAX_BYTES) throw new SyncError('source_response_too_large');
    const reader = response.body.getReader(), decoder = new TextDecoder('utf-8', { fatal: true });
    let content = '', size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); throw new SyncError('source_response_too_large'); }
      content += decoder.decode(value, { stream: true });
    }
    content += decoder.decode();
    if (!content.trim()) throw new SyncError('source_fetch_failed');
    return content;
  } catch (error) {
    if (error instanceof SyncError) throw error;
    throw new SyncError('source_fetch_failed');
  } finally {
    if (userAgentRuleInstalled) {
      try { await chromeApi.declarativeNetRequest.updateSessionRules({ removeRuleIds: [USER_AGENT_RULE] }); }
      catch { throw new SyncError('source_fetch_failed'); }
    }
  }
}

async function syncBrowserSnapshot({ cloud, path, policy, candidateUrl, expectedBeforeURL, allowOriginChange,
  browserCapture, saveBackup, markAttempt, dryRun, checkpoint }) {
  const before = await cloud.getSub();
  await checkpoint();
  if (!fingerprint(policy.revision)) throw new SyncError('source_snapshot_policy_invalid');
  if (before.url !== expectedBeforeURL) throw new SyncError('concurrent_change');
  const url = mergeURL(candidateUrl, before.url, allowOriginChange);
  const content = await browserCapture(url, policy.userAgent);
  await checkpoint();
  if (!dryRun && url !== before.url) {
    const otherFields = { ...before };
    delete otherFields.url;
    await saveBackup({ at: new Date().toISOString(), subscriptionName: before.name, backendUrl: cloud.settings.backendUrl,
      previousURL: before.url, targetId: 'cloud', expectedURLHash: await sha256(url), otherFieldsHash: await sha256(otherFields) });
  } else if (!dryRun) await markAttempt();
  const saved = await cloud.request(path, 'POST', { expectedRevision: policy.revision, url, expectedUrl: before.url,
    content, ...(dryRun ? { dryRun: true } : {}) });
  await checkpoint();
  if (!saved || (dryRun ? saved.stored !== false || saved.status !== 'dry_run' :
      saved.stored !== true || !['updated', 'unchanged'].includes(saved.status)) || !fingerprint(saved.revision) ||
      !Number.isSafeInteger(saved.nodeCount) || saved.nodeCount < policy.minNodes || saved.nodeCount > 10000 ||
      !Number.isSafeInteger(saved.processedNodes) || saved.processedNodes < 1 || saved.processedNodes > 10000) {
    throw new SyncError('source_snapshot_invalid_response');
  }
  const after = await cloud.getSub();
  await checkpoint();
  const expected = dryRun ? before : { ...before, url };
  if (canonical(after) !== canonical(expected)) throw new SyncError('writeback_verification_failed');
  const receipt = await cloud.request(path);
  await checkpoint();
  if (receipt?.revision !== saved.revision || (dryRun ? saved.revision !== policy.revision :
      !fingerprint(saved.contentHash) || receipt.available !== true || receipt.contentHash !== saved.contentHash ||
      receipt.nodeCount !== saved.nodeCount || receipt.processedNodes !== saved.processedNodes)) throw new SyncError('writeback_verification_failed');
  return { result: { status: saved.status, subscriptionName: before.name, mode: 'browser_source_snapshot',
    originalNodes: saved.nodeCount, processedNodes: saved.processedNodes, candidateHost: new URL(url).host } };
}

export async function prepareSourceSnapshot({ cloudSettings, localSettings, candidateUrl, expectedBeforeURL, siteNames,
  cloudFetcher, localFetcherFor, readLocalCatalog, browserCapture, saveBackup, markAttempt,
  checkpoint = async () => {}, allowOriginChange = false, dryRun = false }) {
  const path = '/api/source-snapshot/' + encodeURIComponent(cloudSettings.subscriptionName);
  let policyStatus;
  const cloud = new SubStoreClient(cloudSettings, async (...args) => {
    const response = await cloudFetcher(...args); policyStatus = response.status; return response;
  });
  await checkpoint();
  let policy;
  try { policy = await cloud.request(path); }
  catch (error) {
    // A legacy API may reject an unknown management route; it must not add a
    // local-service dependency to subscriptions that previously worked remotely.
    if (error?.code === 'backend_http_error' && [403, 404].includes(policyStatus)) return undefined;
    throw error;
  }
  await checkpoint();
  if (policy?.allowed === false) return undefined;
  if (policy?.allowed !== true || !Number.isSafeInteger(policy.minNodes) || policy.minNodes < 1 || policy.minNodes > 10000) throw new SyncError('source_snapshot_policy_invalid');
  if (policy.capture === 'raw') return syncBrowserSnapshot({ cloud, path, policy, candidateUrl, expectedBeforeURL,
    allowOriginChange, browserCapture, saveBackup, markAttempt, dryRun, checkpoint });
  if (localSettings?.enabled === false) throw new SyncError('source_snapshot_upgrade_required');
  // "Only validate" continues to mean no backend mutation, including snapshots.
  if (dryRun) return undefined;
  const before = await cloud.getSub();
  await checkpoint();
  if (before.url !== expectedBeforeURL) throw new SyncError('concurrent_change');
  const url = mergeURL(candidateUrl, before.url, allowOriginChange);
  candidateURL(url);
  const catalog = await readLocalCatalog();
  await checkpoint();
  if (!Array.isArray(catalog) || catalog.length > 1000) throw new SyncError('catalog_unavailable');
  const match = chooseSubscription({ candidateUrl: url, siteNames, catalog });
  if (match.status !== 'matched') throw new SyncError(match.status === 'ambiguous' ? 'auto_match_ambiguous' : 'auto_match_none');
  const selected = catalog.find(item => item?.name === match.subscriptionName);
  const chosen = { ...localSettings, subscriptionName: match.subscriptionName };
  const local = new SubStoreClient(chosen, localFetcherFor(chosen));
  const localBefore = await local.getSub();
  await checkpoint();
  if (localBefore.url !== selected.url) throw new SyncError('concurrent_change');
  const preview = await local.preview(localBefore, url);
  await checkpoint();
  // Some providers encode these two account facts as proxy records. Only those
  // exact metadata prefixes may be omitted; unknown invalid/warning nodes fail.
  realNodeCount(preview?.original);
  const original = preview.original.filter(node => !(typeof node?.name === 'string' &&
    /^(剩余流量|套餐到期)[:：]/.test(node.name) && realNodeCount([node]) === 0));
  const originalNodes = realNodeCount(original), processedNodes = realNodeCount(preview?.processed);
  if (!originalNodes || !processedNodes || originalNodes !== original.length) throw new SyncError('candidate_has_no_real_nodes');
  if (originalNodes < policy.minNodes) throw new SyncError('source_snapshot_insufficient_nodes');
  const localCurrent = await local.getSub();
  await checkpoint();
  if (canonical(localCurrent) !== canonical(localBefore)) throw new SyncError('concurrent_change');
  const stored = await cloud.request(path, 'POST', { url, expectedUrl: before.url, original });
  await checkpoint();
  if (stored?.stored !== true || stored.nodeCount !== originalNodes || typeof stored.capturedAt !== 'string' || typeof stored.expiresAt !== 'string' ||
      !Number.isFinite(Date.parse(stored.capturedAt)) || !Number.isFinite(Date.parse(stored.expiresAt)) ||
      Date.parse(stored.expiresAt) <= Date.parse(stored.capturedAt)) throw new SyncError('source_snapshot_invalid_response');
  return { kind: 'validated_local_snapshot', originalNodes, processedNodes,
    capturedAt: new Date(stored.capturedAt).toISOString(), expiresAt: new Date(stored.expiresAt).toISOString() };
}
