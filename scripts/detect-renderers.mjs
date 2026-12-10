// Finds which map library each tool uses, by opening its site in headless Chromium and looking for
// the CSS classes each library puts on a live map. When the home page has no map, it tries up to
// three same-site links that look like demos, examples or the app. Prints evidence; edit the
// `renderer` field with the editor (npm run edit).
//
//   npm i --no-save playwright && npx playwright install chromium
//   node scripts/detect-renderers.mjs [tool-id ...]
//
// "dom" is strong evidence (a rendered map). "net" (library or tile requests) and "tiles" (who serves
// the basemap) are hints only: a site can load Google's tiles into MapLibre, or a library it never shows.
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const DOM = { MapLibre: '.maplibregl-map', Mapbox: '.mapboxgl-map', Leaflet: '.leaflet-container', 'Google Maps': '.gm-style', OpenLayers: '.ol-viewport', 'Esri ArcGIS': '.esri-view', Cesium: '.cesium-widget', 'Apple MapKit': '.mk-map-view' };
const NET = { 'Google Maps': /maps\.googleapis\.com\/maps\/api\/js|maps\.gstatic\.com\/mapfiles/, Mapbox: /api\.mapbox\.com\/(styles|v4|fonts|mapbox-gl-js)|mapbox-gl/, MapLibre: /maplibre/, Leaflet: /leaflet/, OpenLayers: /\bol@|openlayers/ };
const TILES = { MapTiler: /api\.maptiler\.com/, Protomaps: /protomaps|\.pmtiles/, Stadia: /stadiamaps/, CARTO: /cartocdn/, OSM: /tile\.openstreetmap/, OpenFreeMap: /openfreemap/, Mapbox: /api\.mapbox\.com/, Google: /maps\.googleapis|gstatic\.com\/mapfiles/, Thunderforest: /thunderforest/ };
const LINK_HINT = /demo|example|gallery|showcase|explore|template|\/map\/|\/maps\/|\/m\/|embed|viewer|app\./i;

const data = JSON.parse(await readFile(new URL('../src/data/tools.json', import.meta.url), 'utf8'));
let tools = data.tools.filter((t) => t.url);
if (process.argv.length > 2) tools = tools.filter((t) => process.argv.slice(2).includes(t.id));

const browser = await chromium.launch();

async function probe(ctx, url) {
  const page = await ctx.newPage();
  const net = new Set(), tiles = new Set();
  page.on('request', (r) => {
    for (const [k, re] of Object.entries(NET)) if (re.test(r.url())) net.add(k);
    for (const [k, re] of Object.entries(TILES)) if (re.test(r.url())) tiles.add(k);
  });
  const dom = new Set();
  let links = [];
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(6000);
    for (const f of page.frames()) {
      try { for (const k of await f.evaluate((DOM) => Object.entries(DOM).filter(([, s]) => document.querySelector(s)).map(([k]) => k), DOM)) dom.add(k); } catch {}
    }
    links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href));
  } catch {}
  await page.close();
  return { url, dom: [...dom], net: [...net], tiles: [...tiles], links };
}

const queue = [...tools];
await Promise.all(Array.from({ length: 6 }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  while (queue.length) {
    const t = queue.shift();
    const tries = [await probe(ctx, t.url)];
    if (!tries[0].dom.length) {
      const host = new URL(t.url).hostname.replace(/^www\./, '');
      const cands = [...new Set(tries[0].links)].filter((l) => {
        try { const u = new URL(l); return u.hostname.endsWith(host) && LINK_HINT.test(u.hostname + u.pathname) && !/blog|pricing|login|sign|register|privacy|terms/i.test(l); } catch { return false; }
      }).slice(0, 3);
      for (const c of cands) { const p = await probe(ctx, c); tries.push(p); if (p.dom.length) break; }
    }
    console.log(`${t.id.padEnd(18)} ${tries.map((x) => `${x.url} dom:[${x.dom}] net:[${x.net}] tiles:[${x.tiles}]`).join(' || ')}`);
  }
  await ctx.close();
}));
await browser.close();
