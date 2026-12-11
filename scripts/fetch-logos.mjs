// Downloads each tool's site icon into public/logos/<id>.png (128px, via Google's favicon service).
// Run by hand when tools are added: `npm run logos`. Icons that come back as the generic globe
// (tiny files) are deleted, and those cards fall back to a monogram.
import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';

const data = JSON.parse(await readFile(new URL('../src/data/tools.json', import.meta.url), 'utf8'));
let entries = data.tools.filter((t) => t.url);
// Icons fixed by hand (Google's service squashed them). Skipped unless named on the command line.
const HAND_FIXED = new Set(['cartografo']);
// Optional tool ids: only fetch those.
if (process.argv.length > 2) entries = entries.filter((t) => process.argv.slice(2).includes(t.id));
else entries = entries.filter((t) => !HAND_FIXED.has(t.id));
await mkdir(new URL('../public/logos/', import.meta.url), { recursive: true });

for (const { id, url } of entries) {
  if (id === 'squidmaps') continue; // uses the mascot
  const domain = new URL(url).hostname;
  const out = new URL(`../public/logos/${id}.png`, import.meta.url);
  try {
    const res = await fetch(`https://www.google.com/s2/favicons?domain=${domain}&sz=128`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (!res.ok || buf.length < 400) {
      console.log(`✗ ${id} (${domain}): no icon`);
      await unlink(out).catch(() => {});
      continue;
    }
    await writeFile(out, buf);
    console.log(`✓ ${id} (${domain}) ${buf.length} bytes`);
  } catch (e) {
    console.log(`✗ ${id} (${domain}): ${e.message}`);
  }
}
