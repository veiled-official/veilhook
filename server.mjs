import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const ALLOWED_HOSTS = new Set(
  (process.env.VEILED_WEBHOOK_HOSTS || 'api.veiled.lol,veiled.lol,localhost,127.0.0.1')
    .split(',').map((h) => h.trim().toLowerCase()).filter(Boolean)
);
const MAX_BODY = 2 * 1024 * 1024;
const root = dirname(fileURLToPath(import.meta.url));
const WEBHOOK_PATH = /^\/api\/v1\/webhooks\/[\w-]+\/[\w-]+\/?$/;

const json = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

const readBody = (req) => new Promise((resolve, reject) => {
  let size = 0;
  const chunks = [];
  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > MAX_BODY) { reject(Object.assign(new Error('Request body is too large.'), { status: 413 })); req.destroy(); return; }
    chunks.push(chunk);
  });
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  req.on('error', reject);
});

const parseTarget = (raw) => {
  let target;
  try { target = new URL(String(raw)); } catch { return null; }
  if (!['https:', 'http:'].includes(target.protocol)) return null;
  if (!ALLOWED_HOSTS.has(target.hostname.toLowerCase())) return null;
  if (!WEBHOOK_PATH.test(target.pathname)) return null;
  target.search = '';
  target.hash = '';
  return target;
};

const send = async (req, res) => {
  let input;
  try { input = JSON.parse(await readBody(req)); }
  catch (error) { return json(res, error.status || 400, { error: error.status ? error.message : 'Request body must be JSON.' }); }

  const target = parseTarget(input?.url);
  if (!target) return json(res, 400, { error: 'The webhook URL is not a valid Veiled webhook URL.' });
  if (!input.payload || typeof input.payload !== 'object' || Array.isArray(input.payload)) return json(res, 400, { error: 'Missing message payload.' });

  try {
    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'Veilhook/1.0' },
      body: JSON.stringify(input.payload),
      redirect: 'manual',
      signal: AbortSignal.timeout(20_000),
    });
    if (upstream.ok) return json(res, 200, { ok: true });
    let message = '';
    try { const body = await upstream.json(); message = body.error || body.message || ''; } catch {}
    return json(res, upstream.status, { error: message || `Veiled returned status ${upstream.status}.` });
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError';
    return json(res, 502, { error: timedOut ? 'Veiled did not answer in time.' : 'Could not reach Veiled.' });
  }
};

const serveIndex = async (res) => {
  const html = await readFile(join(root, 'index.html'));
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(html);
};

const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    if (req.method === 'POST' && path === '/api/send') return await send(req, res);
    if (req.method === 'GET' && path === '/healthz') return json(res, 200, { ok: true });
    if (req.method === 'GET' && (path === '/' || path === '/index.html')) return await serveIndex(res);
    return json(res, 404, { error: 'Not found.' });
  } catch {
    return json(res, 500, { error: 'Server error.' });
  }
});

server.listen(PORT, HOST, () => console.log(`Veilhook running at http://${HOST}:${PORT}`));

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
