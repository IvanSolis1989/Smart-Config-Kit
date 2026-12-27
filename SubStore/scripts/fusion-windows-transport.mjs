import { execFile } from 'node:child_process';
import { stat } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LOCAL_DEFAULT = 'http://127.0.0.1:38324';
const KV_ORIGIN = 'https://api.cloudflare.com';
const GIST_ORIGIN = 'https://gist.githubusercontent.com';
const KV_BASE_PATH = /^\/client\/v4\/accounts\/[A-Fa-f0-9]{32}\/storage\/kv\/namespaces\/[A-Fa-f0-9]{32}\/values\/$/;
const GIST_RAW_PATH = /^\/[\w-]+\/[A-Fa-f0-9]+\/raw(?:\/(?:[A-Fa-f0-9]{40}\/)?[^/]+)?$/;
const KV_KEYS = [
  'static:fusion:contract:v1', 'static:fusion:recovery-contract:v1',
  'static:fusion:clashmeta', 'static:fusion:verified-pair:v1', 'scki:local-substore-sync:v1',
];
const REQUEST_HEADERS = new Set(['accept', 'cache-control', 'content-type', 'user-agent']);
const HELPER = fileURLToPath(new URL('./fusion-windows-request.ps1', import.meta.url));
const REQUEST_TIMEOUT = 65_000;
const RESPONSE_BUFFER = 36 * 1024 * 1024;

function fail(message) { return new Error(message); }

function checkedURL(value) {
  if (value instanceof URL) value = value.href;
  if (typeof value !== 'string' || /[\\#\s\u0000-\u001f\u007f]/u.test(value)) {
    throw fail('Invalid fusion transport URL');
  }
  let url;
  try { url = new URL(value); } catch { throw fail('Invalid fusion transport URL'); }
  if (url.username || url.password) throw fail('Invalid fusion transport URL');
  return url;
}

function absoluteFile(value, setting) {
  if (typeof value !== 'string' || !isAbsolute(value)) throw fail(`Configure an absolute ${setting} path`);
  return value;
}

function runChild(file, args, { payload, env, maxBuffer, message }) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = execFile(file, args, { env, maxBuffer, timeout: REQUEST_TIMEOUT, windowsHide: true },
        (error, stdout) => error ? reject(fail(message)) : resolve(stdout));
    } catch { reject(fail(message)); return; }
    child.stdin.on('error', () => reject(fail(message)));
    child.stdin.end(payload);
  });
}

function processEnv(env, removed) {
  return Object.fromEntries(Object.entries(env).filter(([key]) => !removed.includes(key.toUpperCase())));
}

async function readToken(env, execute) {
  const cli = absoluteFile(env.FUSION_WRANGLER_JS, 'FUSION_WRANGLER_JS');
  const file = await stat(cli).catch(() => null);
  if (!file?.isFile()) throw fail('Wrangler executable script is unavailable');
  const overrides = {
    WRANGLER_LOG: 'log', WRANGLER_LOG_SANITIZE: 'true', WRANGLER_SEND_METRICS: 'false',
    // Wrangler 4.84.1 sends token JSON through its debug file logger as well as stdout.
    // A child path of the existing CLI file cannot be created. The two output pipes stay private.
    WRANGLER_LOG_PATH: join(cli, 'scki-discard.log'),
  };
  const stdout = await execute(process.execPath, [cli, 'auth', 'token', '--json'], {
    env: { ...processEnv(env, Object.keys(overrides)), ...overrides },
    maxBuffer: 64 * 1024, message: 'Wrangler authentication failed',
  });
  let reply;
  try {
    const text = stdout.trim().replace(/^Proxy environment variables detected\. We'll use your proxy for fetch requests\.\r?\n/u, '');
    reply = JSON.parse(text);
  } catch { throw fail('Wrangler returned invalid authentication data'); }
  if (!['oauth', 'api_token'].includes(reply?.type) || typeof reply.token !== 'string'
    || !/^[A-Za-z0-9._~+/-]+=*$/u.test(reply.token)) {
    throw fail('Wrangler did not return a bearer token');
  }
  return reply.token;
}

function parseResponse(stdout) {
  try {
    const { status, headers, bodyBase64 } = JSON.parse(stdout);
    if (status >= 300 && status < 400) throw fail('Redirect');
    if (!Number.isInteger(status) || typeof bodyBase64 !== 'string') throw fail('Shape');
    const body = Buffer.from(bodyBase64, 'base64');
    const bodyless = status === 204 || status === 205;
    if (bodyless && body.length) throw fail('Unexpected body');
    return new Response(bodyless ? null : body, { status, headers });
  } catch { throw fail('Invalid fusion HTTPS response'); }
}

export function createWindowsTransport({ env = process.env, fetcher = fetch, execute = runChild } = {}) {
  let token;
  return async function request(value, { method = 'GET', body, headers } = {}) {
    let url = checkedURL(value);
    const local = checkedURL(env.FUSION_LOCAL_URL || LOCAL_DEFAULT);
    if (local.protocol !== 'http:' || !['127.0.0.1', '[::1]'].includes(local.hostname)
      || local.pathname !== '/' || local.href !== `${local.origin}/`) {
      throw fail('Invalid fusion loopback origin');
    }
    if (body !== undefined && typeof body !== 'string') throw fail('Fusion request body must be a string');
    if (method === 'GET' && body !== undefined) throw fail('Fusion GET request must not have a body');

    let outgoing;
    try { outgoing = new Headers(headers); } catch { throw fail('Invalid fusion request headers'); }
    for (const key of outgoing.keys()) {
      if (!REQUEST_HEADERS.has(key)) throw fail('Fusion request header is not allowed');
    }

    if (url.origin === local.origin) {
      if (!['GET', 'PATCH'].includes(method)) throw fail('Fusion loopback method is not allowed');
      try {
        return await fetcher(url, {
          method, body, headers: outgoing, redirect: 'error', credentials: 'omit', cache: 'no-store',
          signal: AbortSignal.timeout(REQUEST_TIMEOUT),
        });
      } catch { throw fail('Fusion loopback request failed'); }
    }

    if (url.origin === KV_ORIGIN) {
      const base = checkedURL(env.FUSION_KV_BASE);
      if (base.origin !== KV_ORIGIN || !KV_BASE_PATH.test(base.pathname) || base.href !== `${base.origin}${base.pathname}`
        || !url.href.startsWith(base.href) || !['GET', 'PUT'].includes(method)) {
        throw fail('Fusion KV request is not allowed');
      }
      const key = KV_KEYS.find((name) => url.href === base.href + name || url.href === base.href + encodeURIComponent(name));
      if (!key || (method === 'PUT' && body === undefined)) throw fail('Fusion KV request is not allowed');
      url = new URL(encodeURIComponent(key), base);
    } else if (url.origin === GIST_ORIGIN) {
      const gist = checkedURL(env.FUSION_GIST_URL);
      if (method !== 'GET' || url.href !== gist.href || !GIST_RAW_PATH.test(url.pathname) || url.href !== `${url.origin}${url.pathname}`) {
        throw fail('Fusion Gist request is not allowed');
      }
    } else throw fail('Fusion request host is not allowed');

    const powershell = absoluteFile(env.FUSION_PWSH, 'FUSION_PWSH');
    if (url.origin === KV_ORIGIN) {
      token ??= readToken(env, execute);
      outgoing.set('authorization', `Bearer ${await token}`);
    }
    const stdout = await execute(powershell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-File', HELPER], {
      payload: JSON.stringify({ url: url.href, method, headers: Object.fromEntries(outgoing), body }),
      env: processEnv(env, ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_API_KEY', 'CLOUDFLARE_EMAIL', 'CF_API_TOKEN', 'CF_API_KEY', 'CF_EMAIL']),
      maxBuffer: RESPONSE_BUFFER, message: 'Fusion HTTPS request failed or exceeded the size or time limit',
    });
    return parseResponse(stdout);
  };
}

export const request = createWindowsTransport();
