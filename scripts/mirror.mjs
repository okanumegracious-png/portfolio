import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const BASE = 'https://thatguygracious.framer.website';
const OUT = path.resolve('portfolio/site');
const CONCURRENCY = 8;
// Only archive the site itself and Framer's CDN. Third-party scripts and embeds
// (Google, Instagram, WhatsApp, ...) are noise for a portfolio archive.
const ALLOWED_HOSTS = new Set([new URL(BASE).host, 'framerusercontent.com']);
// GitHub rejects files over 100 MB.
const MAX_BYTES = 95 * 1024 * 1024;

const seen = new Set();
const queue = [];
const stats = { downloaded: 0, skipped: 0, failed: [], bytes: 0 };

function enqueue(url, kind) {
  if (!url || seen.has(url)) return;
  if (!/^https?:/.test(url)) return;
  let host;
  try { host = new URL(url).host; } catch { return; }
  if (!ALLOWED_HOSTS.has(host)) return;
  seen.add(url);
  queue.push({ url, kind });
}

async function fetchWithTimeout(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (portfolio-archive)' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

function safePath(p) {
  return p
    .split('/')
    .map(seg => seg.replace(/[<>:"|?*\\]/g, '_').replace(/\.+$/, '') || '_')
    .join('/');
}

function localPathFor(url) {
  const u = new URL(url);
  let p = decodeURIComponent(u.pathname);
  if (p.endsWith('/') || p === '') p += 'index.html';
  p = safePath(p);
  if (u.host !== new URL(BASE).host) return path.join(OUT, '_external', u.host, p);
  return path.join(OUT, p);
}

function extractFromText(text, baseUrl, kind) {
  const add = (raw) => {
    if (!raw) return;
    raw = raw.trim().replace(/^['"]|['"]$/g, '');
    if (!raw || raw.startsWith('data:') || raw.startsWith('#')) return;
    try {
      const abs = new URL(raw, baseUrl).href.split('#')[0];
      const ext = new URL(abs).pathname.split('.').pop().toLowerCase();
      let k = 'other';
      if (['js', 'mjs'].includes(ext)) k = 'js';
      else if (ext === 'css') k = 'css';
      else if (['png', 'jpg', 'jpeg', 'webp', 'avif', 'gif', 'svg', 'ico'].includes(ext)) k = 'img';
      else if (['woff', 'woff2', 'ttf', 'otf'].includes(ext)) k = 'font';
      else if (['mp4', 'webm', 'mov'].includes(ext)) k = 'video';
      enqueue(abs, k);
    } catch {}
  };

  if (kind === 'html') {
    for (const m of text.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) add(m[1]);
    for (const m of text.matchAll(/srcset\s*=\s*["']([^"']+)["']/gi))
      for (const part of m[1].split(',')) add(part.trim().split(/\s+/)[0]);
    for (const m of text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) add(m[1]);
    for (const m of text.matchAll(/["'](\/_framer\/[^"']+\.(?:js|css|woff2?|png|jpe?g|webp|svg))["']/g)) add(m[1]);
  } else if (kind === 'css') {
    for (const m of text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) add(m[1]);
    for (const m of text.matchAll(/@import\s+['"]([^'"]+)['"]/gi)) add(m[1]);
  } else if (kind === 'js') {
    // same-origin chunk references and framerusercontent asset URLs embedded in bundles
    for (const m of text.matchAll(/["'`](\/_framer\/[^"'`\s]+)["'`]/g)) add(m[1]);
    for (const m of text.matchAll(/["'`](https:\/\/framerusercontent\.com\/[^"'`\s]+)["'`]/g)) add(m[1]);
  }
}

async function worker() {
  while (queue.length) {
    const { url, kind } = queue.shift();
    try {
      const dest = localPathFor(url);
      let text = null;
      let k = null;
      if (existsSync(dest)) {
        stats.skipped++;
        if (['html', 'css', 'js'].includes(kind)) {
          text = readFileSync(dest, 'utf8');
          k = kind;
        }
      } else {
        const res = await fetchWithTimeout(url);
        const len = Number(res.headers.get('content-length') || 0);
        if (len > MAX_BYTES) {
          stats.failed.push({ url, error: `too large for git (${len} bytes)` });
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        await fs.mkdir(path.dirname(dest), { recursive: true });
        await fs.writeFile(dest, buf);
        stats.downloaded++;
        stats.bytes += buf.length;
        const ct = res.headers.get('content-type') || '';
        if (kind === 'html' || kind === 'css' || kind === 'js' || /text\/html|text\/css|javascript/.test(ct)) {
          text = buf.toString('utf8');
          k = ct.includes('text/html') ? 'html' : ct.includes('text/css') ? 'css' : kind === 'html' ? 'html' : kind === 'css' ? 'css' : 'js';
        }
      }
      if (text !== null && k !== null) extractFromText(text, url, k);
    } catch (e) {
      stats.failed.push({ url, error: String(e?.message || e) });
    }
  }
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const sitemap = await (await fetchWithTimeout(`${BASE}/sitemap.xml`)).text();
  const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  if (!routes.includes(BASE + '/')) routes.unshift(BASE + '/');

  // Page HTML first (sequentially so assets from all pages get queued), then assets.
  for (const route of routes) {
    try {
      const res = await fetchWithTimeout(route);
      const text = await res.text();
      const u = new URL(route);
      const dest = path.join(OUT, decodeURIComponent(u.pathname), 'index.html');
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, text);
      stats.downloaded++;
      stats.bytes += Buffer.byteLength(text);
      extractFromText(text, route, 'html');
    } catch (e) {
      stats.failed.push({ url: route, error: String(e?.message || e) });
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  await fs.writeFile(path.join(OUT, '_mirror-report.json'), JSON.stringify(stats, null, 2));
  console.log(JSON.stringify({ downloaded: stats.downloaded, bytes: stats.bytes, failed: stats.failed.length, failedSample: stats.failed.slice(0, 10) }, null, 2));
}

main();
