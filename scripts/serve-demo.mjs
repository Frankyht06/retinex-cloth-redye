#!/usr/bin/env node
/**
 * Zero-dependency local static server + stateless CORS pass-through proxy
 * for BYOK studio image endpoints (Alibaba DashScope Qwen & Volcengine Ark)
 * whose upstream REST APIs do not emit browser CORS headers.
 *
 * Strictly stateless: never reads server .env files or process.env API keys.
 * Only forwards the Authorization header explicitly entered by the user in the browser UI.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 4178);

const ALLOWED_PROXY_HOSTS = new Set([
  'dashscope.aliyuncs.com',
  'dashscope-intl.aliyuncs.com',
  'ark.cn-beijing.volces.com',
  'ark.ap-southeast.bytepluses.com',
  'api.siliconflow.cn',
  'generativelanguage.googleapis.com',
  'api.openai.com',
  'openrouter.ai',
]);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm',
  '.onnx': 'application/octet-stream',
  '.tflite': 'application/octet-stream',
  '.task': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
};

http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  if (parsedUrl.pathname === '/__byok_proxy') {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, HEAD',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Target-Url, X-DashScope-Async',
      });
      res.end();
      return;
    }

    if (req.method === 'HEAD') {
      res.writeHead(200, { 'Access-Control-Allow-Origin': '*' });
      res.end();
      return;
    }

    if (req.method === 'GET' && parsedUrl.searchParams.get('capabilities') === '1') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify({ proxy: true }));
      return;
    }

    const targetRaw = req.headers['x-target-url'] || parsedUrl.searchParams.get('target');
    let targetUrl;
    try {
      targetUrl = new URL(String(targetRaw || ''));
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'Invalid X-Target-Url' } }));
      return;
    }

    if (targetUrl.protocol !== 'https:' || !ALLOWED_PROXY_HOSTS.has(targetUrl.hostname)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: `Host not in local BYOK allowlist: ${targetUrl.hostname}` } }));
      return;
    }

    const clientAuth = String(req.headers['authorization'] || '').trim();
    if (!clientAuth || clientAuth === 'Bearer') {
      res.writeHead(401, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify({ error: { message: 'Missing user BYOK API Key in Authorization header.' } }));
      return;
    }

    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const bodyBuf = Buffer.concat(chunks);

    const forwardHeaders = { Authorization: clientAuth };
    if (req.headers['content-type']) forwardHeaders['Content-Type'] = req.headers['content-type'];
    if (req.headers['x-dashscope-async']) forwardHeaders['X-DashScope-Async'] = req.headers['x-dashscope-async'];

    try {
      const upstream = await fetch(targetUrl.toString(), {
        method: req.method,
        headers: forwardHeaders,
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : bodyBuf,
      });
      const respBuf = Buffer.from(await upstream.arrayBuffer());
      res.writeHead(upstream.status, {
        'Content-Type': upstream.headers.get('content-type') || 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(respBuf);
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: err.message || 'Upstream fetch error' } }));
    }
    return;
  }

  const clean = decodeURIComponent(parsedUrl.pathname);
  let fp = path.resolve(ROOT, '.' + (clean === '/' ? '/demo/index.html' : clean));
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const stat = fs.statSync(fp);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-cache',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(fp).pipe(res);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`2.5D Try-On Atelier running at http://127.0.0.1:${PORT}/demo/`);
});
