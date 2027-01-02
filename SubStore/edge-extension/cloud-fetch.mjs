// Sub-Store Cloudflare transport v1.9.0. See CHANGELOG.md.
import { candidateURL, normalizeCloudBackendUrl, realNodeCount } from './core.mjs';

function failure(code) { return Object.assign(new Error(code), { code }); }
function checkAbort(signal) {
  if (signal?.aborted) throw new DOMException('The operation was aborted.', 'AbortError');
}

/** A permission-gated service-worker transport, never exposed to page scripts. */
export function createCloudFetcher(chromeApi, settings, {
  assertCurrent = () => {}, onWriteSent = () => {}, onWriteRejected = () => {}, fetcher = fetch,
} = {}) {
  let backendUrl;
  try { backendUrl = normalizeCloudBackendUrl(settings?.backendUrl); }
  catch { throw failure('cloud_transport_invalid_settings'); }
  const name = settings?.subscriptionName;
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || /[\x00-\x1f\x7f]/.test(name)) {
    throw failure('cloud_transport_invalid_settings');
  }
  const subPath = '/api/sub/' + encodeURIComponent(name);
  const snapshotPath = '/api/source-snapshot/' + encodeURIComponent(name);
  const durablePath = '/api/local-snapshot/' + encodeURIComponent(name);
  const origin = new URL(backendUrl).origin;

  return async function cloudFetch(input, request = {}) {
    checkAbort(request.signal);
    let path, method, captureWrite = false, rawCapture = false;
    try {
      if (typeof input !== 'string' || !input.startsWith(backendUrl + '/')) throw new Error();
      const parsed = new URL(input);
      if (parsed.href !== input || parsed.origin !== origin || parsed.username || parsed.password || parsed.hash) throw new Error();
      path = input.slice(backendUrl.length);
      method = request.method || 'GET';
      const durable = name === '都是梦' && path === durablePath;
      const read = method === 'GET' && (path === '/api/subs' || path === subPath || path === snapshotPath || durable);
      const preview = method === 'POST' && path === '/api/preview/sub?target=JSON';
      const patch = method === 'PATCH' && path === subPath;
      const snapshot = method === 'POST' && path === snapshotPath;
      const durableWrite = durable && method === 'POST';
      if (!read && !preview && !patch && !snapshot && !durableWrite) throw new Error();
      if (read && request.body !== undefined && request.body !== null) throw new Error();
      if (preview || patch || snapshot || durableWrite) {
        if (typeof request.body !== 'string' || new TextEncoder().encode(request.body).length > 4 * 1024 * 1024) throw new Error();
        const body = JSON.parse(request.body);
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
        const keys = Object.keys(body).sort().join(',');
        if (durableWrite) {
          if (!/^[a-f0-9]{64}$/.test(body.expectedRevision)) throw new Error();
          if (keys === 'content,expectedRevision' || (keys === 'content,dryRun,expectedRevision' && body.dryRun === true)) {
            if (typeof body.content !== 'string' || !body.content.trim()) throw new Error();
            rawCapture = true;
          } else if (keys === 'expectedRevision,original' || (keys === 'dryRun,expectedRevision,original' && body.dryRun === true)) {
            if (!Array.isArray(body.original) || body.original.length < 18 || body.original.length > 10000 || realNodeCount(body.original) !== body.original.length || body.original.some(n=>typeof n.name!=='string'||!n.name.trim())) throw new Error();
          } else if (keys !== 'expectedRevision,restoreContent' || typeof body.restoreContent !== 'string' || !body.restoreContent.trim()) throw new Error();
          captureWrite = body.dryRun !== true;
        } else if (snapshot) {
          if (keys === 'content,expectedRevision,expectedUrl,url' || (keys === 'content,dryRun,expectedRevision,expectedUrl,url' && body.dryRun === true)) {
            if (typeof body.content !== 'string' || !body.content.trim() || !/^[a-f0-9]{64}$/.test(body.expectedRevision)) throw new Error();
            rawCapture = true;
            captureWrite = body.dryRun !== true;
          } else if (keys !== 'expectedUrl,original,url' || !Array.isArray(body.original) ||
              !body.original.length || body.original.length > 10000 || realNodeCount(body.original) !== body.original.length ||
              body.original.some(node => typeof node.name !== 'string' || !node.name.trim())) throw new Error();
          candidateURL(body.url); candidateURL(body.expectedUrl);
        } else if (patch) {
          if (Object.keys(body).length !== 1 || !Object.hasOwn(body, 'url')) throw new Error();
          candidateURL(body.url);
        } else if (body.name !== name) throw new Error();
      }
    } catch { throw failure('cloud_transport_invalid_request'); }

    await assertCurrent();
    checkAbort(request.signal);
    let permitted = false;
    try { permitted = await chromeApi.permissions.contains({ origins: [origin + '/*'] }); } catch {}
    if (!permitted) throw failure('cloud_permission_required');
    // Permission lookup is asynchronous: close the candidate/revocation window
    // again immediately before the real request, including its write marker.
    await assertCurrent();
    checkAbort(request.signal);
    if (method === 'PATCH' || captureWrite) onWriteSent();
    let response;
    try {
      response = await fetcher(input, { ...request, method, credentials: 'omit', redirect: 'error', cache: 'no-store' });
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      throw failure('cloud_backend_request_failed');
    }
    if (rawCapture && [400, 403, 409, 413].includes(response.status)) {
      if (captureWrite) onWriteRejected();
      if (response.status === 409) throw failure('concurrent_change');
      if (response.status === 413) throw failure('source_response_too_large');
      throw failure('source_snapshot_rejected');
    }
    return response;
  };
}
