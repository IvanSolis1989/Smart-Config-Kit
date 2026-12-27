import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createWindowsTransport } from './fusion-windows-transport.mjs';

const kvBase = `https://api.cloudflare.com/client/v4/accounts/${'1'.repeat(32)}/storage/kv/namespaces/${'2'.repeat(32)}/values/`;
const gist = 'https://gist.githubusercontent.com/example/abcd/raw/fusion.yaml';
const fixtureEnv = {
  FUSION_GIST_URL: gist,
  FUSION_KV_BASE: kvBase,
  FUSION_PWSH: process.execPath,
  FUSION_WRANGLER_JS: fileURLToPath(import.meta.url),
  CLOUDFLARE_API_TOKEN: 'synthetic-for-wrangler',
};

test('loopback requests use fetch, preserve PATCH bytes, and reject redirects', async (t) => {
  const received = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    received.push({ path: req.url, method: req.method, body: Buffer.concat(chunks).toString('utf8') });
    if (req.url === '/redirect') res.writeHead(302, { Location: '/unexpected' });
    res.end('响应');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = createWindowsTransport({
    env: { FUSION_LOCAL_URL: base },
    execute: () => assert.fail('Loopback must not launch a child process'),
  });

  const body = '{"name":"融合"}';
  const result = await request(new URL(`${base}/api/collection/fusion`), {
    method: 'PATCH', body, headers: { 'content-type': 'application/json' },
  });
  assert.equal(await result.text(), '响应');
  const downloadPath = `/download/collection/${encodeURIComponent('融合机场')}/ClashMeta?noFlow=true`;
  assert.equal((await request(new URL(base + downloadPath))).status, 200);
  await assert.rejects(request(`${base}/redirect`), /loopback request failed/);
  assert.deepEqual(received, [
    { path: '/api/collection/fusion', method: 'PATCH', body },
    { path: downloadPath, method: 'GET', body: '' },
    { path: '/redirect', method: 'GET', body: '' },
  ]);
});

test('remote requests attach cached auth only to the configured KV keys', async () => {
  const received = [];
  let authCalls = 0;
  const bytes = Buffer.from('\uFEFF融合\r\n', 'utf8');
  const request = createWindowsTransport({
    env: fixtureEnv,
    fetcher: () => assert.fail('Remote transport must not use fetch'),
    async execute(_file, args, options) {
      if (args.at(-1) === '--json') {
        authCalls++;
        assert.equal(options.payload, undefined);
        assert.equal(options.env.CLOUDFLARE_API_TOKEN, 'synthetic-for-wrangler');
        assert.match(options.env.WRANGLER_LOG_PATH, /fusion-windows-transport\.test\.mjs[\\/]scki-discard\.log$/u);
        return 'Proxy environment variables detected. We\'ll use your proxy for fetch requests.\r\n{"type":"oauth","token":"synthetic-test-token"}';
      }
      assert.equal(options.env.CLOUDFLARE_API_TOKEN, undefined);
      assert.ok(args.every((arg) => !arg.includes('synthetic-test-token')));
      const payload = JSON.parse(options.payload);
      received.push(payload);
      return JSON.stringify({ status: payload.method === 'PUT' ? 200 : 404, headers: { 'content-type': 'text/plain' }, bodyBase64: bytes.toString('base64') });
    },
  });

  const anon = await request(gist);
  assert.equal(authCalls, 0);
  assert.equal(anon.status, 404);
  assert.equal(anon.headers.get('content-type'), 'text/plain');
  assert.deepEqual(Buffer.from(await anon.arrayBuffer()), bytes);
  assert.equal(received[0].headers.authorization, undefined);

  const first = `${kvBase}static:fusion:contract:v1`;
  const second = `${kvBase}static%3Afusion%3Aclashmeta`;
  const third = `${kvBase}static%3Afusion%3Arecovery-contract%3Av1`;
  const fourth = `${kvBase}scki%3Alocal-substore-sync%3Av1`;
  const fifth = `${kvBase}static%3Afusion%3Averified-pair%3Av1`;
  await Promise.all([request(first), request(second), request(third), request(fourth), request(fifth)]);
  const body = JSON.stringify({ contract: { schemaVersion: 1 }, content: '融合\r\n' });
  const put = await request(fifth, { method: 'PUT', body, headers: { 'content-type': 'application/octet-stream' } });
  assert.equal(put.status, 200);
  assert.equal(authCalls, 1);
  assert.ok(received.some(({ url }) => url === `${kvBase}static%3Afusion%3Acontract%3Av1`));
  for (const { headers } of received.slice(1)) assert.equal(headers.authorization, 'Bearer synthetic-test-token');
  assert.equal(received.at(-1).url, fifth);
  assert.equal(received.at(-1).body, body);
});

test('reject unapproved destinations, methods and headers before starting a process', async () => {
  const request = createWindowsTransport({ env: fixtureEnv, execute: () => assert.fail('Unapproved request launched a child process') });
  const key = `${kvBase}static%3Afusion%3Aclashmeta`;
  for (const [url, options] of [
    ['https://attacker.example/data'],
    [gist.replace('gist.githubusercontent.com', 'gist.githubusercontent.com.attacker.example')],
    [gist.replace('/raw/', '/blob/')],
    [gist, { method: 'PUT', body: 'test' }],
    [gist, { headers: { Authorization: 'Bearer test' } }],
    [gist, { headers: { Cookie: 'test=1' } }],
    [gist, { headers: { Host: 'attacker.example' } }],
    [key.replace('https://', 'http://')],
    [key.replace('api.cloudflare.com', 'user:pass@api.cloudflare.com')],
    [key.replace('api.cloudflare.com', 'api.cloudflare.com:444')],
    [key.replace('2'.repeat(32), '3'.repeat(32))],
    [key.replace('static%3Afusion%3Aclashmeta', 'another-key')],
    [`${kvBase}static%3Afusion%3Averified-pair%3Av2`],
    [key + '?expiration_ttl=60'],
    [key + '#fragment'],
    [key, { method: 'DELETE' }],
    [key, { method: 'PUT' }],
  ]) {
    await assert.rejects(request(url, options), /(?:Invalid|not allowed)/);
  }
});

test('reject remote redirects without returning their response data', async () => {
  const request = createWindowsTransport({
    env: fixtureEnv,
    async execute() {
      return JSON.stringify({ status: 302, headers: { location: 'https://attacker.example/opaque-data' }, bodyBase64: '' });
    },
  });
  await assert.rejects(request(gist), { message: 'Invalid fusion HTTPS response' });
});
