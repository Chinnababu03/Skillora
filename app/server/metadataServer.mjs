/**
 * SSRF-hardened URL metadata fetcher + static SPA server for Google Cloud Run.
 * Serves /api/metadata?url=... and, when built, serves dist/ with SPA fallback.
 */
import dns from 'node:dns/promises';
import fs from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 512 * 1024;
const TIMEOUT_MS = 5000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  const normalized = ip.toLowerCase();
  return (
    normalized === '::1' ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe80')
  );
}

async function assertSafeUrl(rawUrl) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are allowed.');
  }
  const records = await dns.lookup(parsed.hostname, { all: true });
  if (records.length === 0) {
    throw new Error('Hostname could not be resolved.');
  }
  for (const rec of records) {
    if (isPrivateIp(rec.address)) {
      throw new Error('Private or internal network addresses are blocked.');
    }
  }
  return parsed;
}

function extractMeta(html, property) {
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const match = html.match(regex);
  return match?.[1]?.trim();
}

export async function fetchCourseMetadata(rawUrl) {
  const parsed = await assertSafeUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'User-Agent': 'SkilloraMetadataBot/1.0' },
    });
    if (res.status >= 300 && res.status < 400) {
      throw new Error('Redirects are blocked for security.');
    }
    if (!res.ok) {
      throw new Error(`Upstream returned HTTP ${res.status}`);
    }
    const reader = res.body?.getReader();
    const chunks = [];
    let total = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_BYTES) {
          throw new Error('Response exceeded maximum allowed size.');
        }
        chunks.push(value);
      }
    }
    const html = Buffer.concat(chunks).toString('utf8');
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    return {
      title: extractMeta(html, 'og:title') ?? titleMatch?.[1]?.trim() ?? parsed.hostname,
      description: extractMeta(html, 'og:description') ?? extractMeta(html, 'description') ?? '',
      provider: parsed.hostname.replace(/^www\./, ''),
      url: parsed.toString(),
    };
  } finally {
    clearTimeout(timer);
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');

async function serveStatic(reqUrl, res) {
  const cleanPath = (reqUrl || '/').split('?')[0];
  const candidate = path.normalize(
    path.join(distDir, cleanPath === '/' ? 'index.html' : cleanPath)
  );
  if (!candidate.startsWith(distDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let filePath = candidate;
  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) {
      filePath = path.join(distDir, 'index.html');
    }
  } catch {
    filePath = path.join(distDir, 'index.html');
  }

  try {
    const content = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    const headers = {
      'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    };
    if (filePath.includes(`${path.sep}assets${path.sep}`)) {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    }
    res.writeHead(200, headers);
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const port = Number(process.env.PORT ?? 8081);
  const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url?.startsWith('/api/metadata?url=')) {
      const target = decodeURIComponent(req.url.slice('/api/metadata?url='.length));
      try {
        const data = await fetchCourseMetadata(target);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Invalid URL' }));
      }
      return;
    }

    if (req.method === 'GET' && req.url === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    await serveStatic(req.url, res);
  });
  server.listen(port, '0.0.0.0', () => {
    console.log(`Skillora server listening on http://0.0.0.0:${port}`);
  });
}
