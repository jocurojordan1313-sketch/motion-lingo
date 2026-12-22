// Writes every loop in packages/loops to apps/web/public/media and lists it in media.json.
// Run after changing a loop, the palette or the brand font: npm run loops
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { terms } from '../packages/catalog/src/index.ts';
import { queue, queueMarkdown } from './loop-queue.ts';
import { compile, loops, still } from '../packages/loops/src/index.ts';

const pub = fileURLToPath(new URL('../apps/web/public/', import.meta.url));
mkdirSync(pub + 'media', { recursive: true });
const byId = new Map(terms.map(t => [t.id, t]));
const seen = new Set<string>();
const media = JSON.parse(readFileSync(pub + 'media.json', 'utf8'));
const WORKERS = 4;
/** Draws one worker's share of the loops and returns how many bytes they came to. */
const drawShare = (share: number) => loops.reduce((bytes, loop, i) => {
  if (i % WORKERS !== share) return bytes;
  const svg = compile(loop);
  writeFileSync(`${pub}media/${loop.id}.svg`, svg);
  writeFileSync(`${pub}media/${loop.id}.still.svg`, still(loop));
  return bytes + svg.length;
}, 0);
if (!isMainThread) { parentPort!.postMessage(drawShare(workerData as number)); process.exit(0); }

for (const loop of loops) {
  if (seen.has(loop.id)) throw new Error(`two loops for ${loop.id}`);
  if (!byId.has(loop.id)) throw new Error(`no term called ${loop.id}`);
  seen.add(loop.id);
  media[loop.id] = {
    src: `media/${loop.id}.svg`, poster: `media/${loop.id}.still.svg`,
    ...(existsSync(`${pub}media/${loop.id}.mp3`) ? { audio: `media/${loop.id}.mp3` } : {}),
  };
}
const shares = await Promise.all(Array.from({ length: WORKERS }, (_, share) => new Promise<number>((done, fail) => {
  new Worker(new URL(import.meta.url), { workerData: share }).on('message', done).on('error', fail);
})));
const bytes = shares.reduce((a, b) => a + b, 0);
const sorted = Object.fromEntries(Object.entries(media).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(pub + 'media.json', '{\n' + Object.entries(sorted).map(([id, e]) => `  ${JSON.stringify(id)}: ${JSON.stringify(e)}`).join(',\n') + '\n}\n');
console.log(`${loops.length} loops, ${(bytes / 1024).toFixed(0)} KB, average ${(bytes / loops.length / 1024).toFixed(1)} KB`);
writeFileSync(fileURLToPath(new URL('../packages/loops/QUEUE.md', import.meta.url)), queueMarkdown(seen));
console.log(`${terms.length - seen.size} terms left in ${queue(seen).length} batches (packages/loops/QUEUE.md)`);
