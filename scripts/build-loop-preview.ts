// A gallery of the finished loops, for reviewing a batch on a phone. Run: npm run loops:preview
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, terms } from '../packages/catalog/src/index.ts';
import { loops } from '../packages/loops/src/index.ts';
import { C } from '../packages/loops/src/palette.ts';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const out = at('../packages/loops/dist/preview/'), pub = at('../apps/web/public/');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// Drawings travel in packs, so the page only fetches the ones near the screen.
const PACK = 30;
const media = JSON.parse(readFileSync(pub + 'media.json', 'utf8')), byId = new Map(terms.map(t => [t.id, t]));
const data = loops.map(l => { const t = byId.get(l.id)!; return { id: l.id, name: t.name, cat: t.cat, desc: t.desc, sound: Boolean(media[l.id]?.audio) }; })
  .sort((a, b) => CATEGORIES.indexOf(a.cat) - CATEGORIES.indexOf(b.cat)).map((d, i) => ({ ...d, pack: Math.floor(i / PACK) }));
const html = readFileSync(at('../packages/loops/preview/index.html'), 'utf8')
  .replace('/*COLORS*/', Object.entries(C).map(([k, v]) => `--${k}:${v}`).join(';'))
  .replace('/*DATA*/[]', JSON.stringify(data).replace(/</g, '\\u003c'))
  .replaceAll('{{done}}', loops.length.toLocaleString('en-US')).replaceAll('{{total}}', terms.length.toLocaleString('en-US'));
writeFileSync(out + 'index.html', html);
for (let n = 0; n * PACK < data.length; n++) writeFileSync(`${out}loops-${n}.json`, JSON.stringify(Object.fromEntries(data.filter(d => d.pack === n)
  .map(({ id }) => [id, [readFileSync(`${pub}media/${id}.svg`, 'utf8'), readFileSync(`${pub}media/${id}.still.svg`, 'utf8')]]))));
for (const d of data) if (d.sound) cpSync(`${pub}media/${d.id}.mp3`, `${out}${d.id}.mp3`);
console.log(`${loops.length} loops in ${out}`);
