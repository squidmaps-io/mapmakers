// Local editor for src/data/tools.json. No dependencies; listens on localhost only.
//   npm run edit            → http://localhost:4331
//   PORT=5000 npm run edit
// Run `npm run dev` alongside it to see changes on the site: Astro reloads when the JSON is saved.
import { createServer } from 'node:http';
import { readFile, writeFile, rename, mkdir, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'src/data/tools.json');
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT) || 4331;

const FREE = ['free', 'freemium', 'trial', 'none'];
const VIEWS = ['unlimited', 'limited'];
const RENDERERS = ['Google Maps', 'Mapbox', 'MapLibre', 'Leaflet', 'OpenLayers'];
const TOOL_KEYS = ['id', 'name', 'url', 'category', 'blurb', 'free', 'freeNote', 'paid', 'tags', 'views', 'renderer', 'ours'];

/** Returns a list of problems; an empty list means the data can be saved. */
function validate(data) {
  const errors = [];
  if (!data || !Array.isArray(data.tools) || !Array.isArray(data.categories) || !data.checked) return ['Malformed data'];
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(data.checked.iso ?? '')) errors.push('"Prices checked" date must look like 2026-12');
  if (!data.checked.label?.trim()) errors.push('"Prices checked" label is empty');
  const catIds = new Set();
  for (const c of data.categories) {
    if (!/^[a-z0-9-]+$/.test(c.id ?? '')) errors.push(`Category id "${c.id}" must be lowercase letters, numbers and dashes`);
    if (catIds.has(c.id)) errors.push(`Duplicate category id "${c.id}"`);
    catIds.add(c.id);
    if (!c.name?.trim()) errors.push(`Category "${c.id}" has no name`);
    if (!/^#[0-9a-f]{6}$/i.test(c.color ?? '')) errors.push(`Category "${c.id}" color must be a hex color like #1e7a6c`);
    if (!['grid', 'list'].includes(c.tier)) errors.push(`Category "${c.id}" must be shown in the grid or the specialized list`);
  }
  const ids = new Set();
  for (const t of data.tools) {
    const who = t.name || t.id || '(unnamed tool)';
    if (!/^[a-z0-9-]+$/.test(t.id ?? '')) errors.push(`${who}: id must be lowercase letters, numbers and dashes`);
    if (ids.has(t.id)) errors.push(`${who}: duplicate id "${t.id}"`);
    ids.add(t.id);
    if (!t.name?.trim()) errors.push(`${who}: name is required`);
    if (t.url !== null) {
      try {
        if (!/^https?:$/.test(new URL(t.url).protocol)) throw 0;
      } catch {
        errors.push(`${who}: URL must start with http:// or https:// (or leave it empty to hide the tool)`);
      }
    }
    if (!catIds.has(t.category)) errors.push(`${who}: unknown category "${t.category}"`);
    if (!t.blurb?.trim()) errors.push(`${who}: description is required`);
    if (t.free !== undefined && !FREE.includes(t.free)) errors.push(`${who}: unknown free tier "${t.free}"`);
    if (t.views !== undefined && !VIEWS.includes(t.views)) errors.push(`${who}: unknown view policy "${t.views}"`);
    for (const r of t.renderer ?? []) if (!RENDERERS.includes(r)) errors.push(`${who}: unknown map library "${r}"`);
    for (const k of Object.keys(t)) if (!TOOL_KEYS.includes(k)) errors.push(`${who}: unknown field "${k}"`);
  }
  return errors;
}

/** Same data, with tool fields in a fixed order and empty optional fields dropped, so diffs stay small. */
function normalize(data) {
  return {
    checked: { iso: data.checked.iso.trim(), label: data.checked.label.trim() },
    categories: data.categories.map(({ id, name, blurb, color, tier }) => ({ id, name: name.trim(), blurb: (blurb ?? '').trim(), color: color.toLowerCase(), tier })),
    tools: data.tools.map((t) => {
      const out = {};
      for (const k of TOOL_KEYS) {
        let v = t[k];
        if (typeof v === 'string') v = v.trim();
        if (Array.isArray(v)) v = v.map((x) => x.trim()).filter(Boolean);
        if (k === 'url') { out.url = v || null; continue; }
        if (v === undefined || v === '' || v === false || (Array.isArray(v) && !v.length)) continue;
        out[k] = v;
      }
      return out;
    }),
  };
}

async function fetchLogo(tool) {
  const domain = new URL(tool.url).hostname;
  const res = await fetch(`https://www.google.com/s2/favicons?domain=${domain}&sz=128`, { signal: AbortSignal.timeout(15000) });
  const buf = Buffer.from(await res.arrayBuffer());
  const out = path.join(PUBLIC, 'logos', `${tool.id}.png`);
  if (!res.ok || buf.length < 400) {
    await unlink(out).catch(() => {});
    return { ok: false, message: `No icon found for ${domain}; the card will show a monogram.` };
  }
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, buf);
  return { ok: true, message: `Saved icon for ${domain}.` };
}

const send = (res, status, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const readBody = (req) =>
  new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > 5e6) reject(new Error('Too large')); else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    // Only accept same-origin writes: a page on another site can't post to this server.
    if (req.method !== 'GET' && req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) return send(res, 403, { error: 'Cross-origin request refused' });

    if (req.method === 'GET' && url.pathname === '/') {
      return send(res, 200, await readFile(path.join(path.dirname(fileURLToPath(import.meta.url)), 'editor.html')), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/api/data') return send(res, 200, await readFile(DATA, 'utf8'));
    if (req.method === 'PUT' && url.pathname === '/api/data') {
      let data;
      try { data = JSON.parse(await readBody(req)); } catch { return send(res, 400, { errors: ['Not valid JSON'] }); }
      const errors = validate(data);
      if (errors.length) return send(res, 422, { errors });
      const tmp = `${DATA}.tmp`;
      await writeFile(tmp, JSON.stringify(normalize(data), null, 2) + '\n');
      await rename(tmp, DATA);
      return send(res, 200, { ok: true, savedAt: new Date().toISOString() });
    }
    const logo = url.pathname.match(/^\/api\/logo\/([a-z0-9-]+)$/);
    if (req.method === 'POST' && logo) {
      const body = JSON.parse((await readBody(req)) || '{}');
      if (!body.url) return send(res, 400, { ok: false, message: 'Add a URL first.' });
      return send(res, 200, await fetchLogo({ id: logo[1], url: body.url }));
    }
    // Icons and brand images, for the card preview.
    const asset = url.pathname.match(/^\/(logos|brand)\/([a-z0-9._-]+\.(png|svg))$/);
    if (req.method === 'GET' && asset) {
      try {
        const buf = await readFile(path.join(PUBLIC, asset[1], asset[2]));
        return send(res, 200, buf, asset[3] === 'svg' ? 'image/svg+xml' : 'image/png');
      } catch { return send(res, 404, 'Not found', 'text/plain'); }
    }
    send(res, 404, { error: 'Not found' });
  } catch (e) {
    send(res, 500, { error: String(e.message ?? e) });
  }
});

server.listen(PORT, '127.0.0.1', () => console.log(`Cheat sheet editor: http://localhost:${PORT}  (editing ${path.relative(ROOT, DATA)})`));
