// One small, silent MP4 per term, for apps that can't play the animated SVGs (Bin Wizard).
// Run: npm run loops:video -- <out folder> [ids...]   Writes <id>.mp4 and index.json. Needs ffmpeg and Playwright's Chromium.
// 320 px square, 24 frames a second, H.264, opaque, exactly one loop long, first frame follows the last.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FPS = 24, SIZE = 320, SIDE = 4, WORKERS = 3;
/** Drawn first, so a reviewer sees the most used ones early. */
const FIRST = ['easing', 'maskreveal', 'crashzoom', 'jumpcut', 'stagger', 'dof', 'negative', 'whip', 'dollyzoom'];
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const [dir, ...only] = process.argv.slice(2);
if (!dir) throw new Error('Give an output folder.');
const out = resolve(dir);
mkdirSync(out, { recursive: true });

const terms: { id: string }[] = JSON.parse(readFileSync(at('../exports/native/terms.json'), 'utf8')).terms;
const all = terms.map(t => t.id), order = [...FIRST, ...all.filter(id => !FIRST.includes(id))];
const loops = (only.length ? only : order).map(id => {
  const svg = readFileSync(at(`../apps/web/public/media/${id}.svg`), 'utf8');
  const seconds = Math.max(...[...svg.matchAll(/ dur="([\d.]+)s"/g)].map(m => Number(m[1])));
  if (!(seconds > 0)) throw new Error(`${id} has no motion`);
  return { id, svg, seconds, frames: Math.round(seconds * FPS) };
});

/** Films a sheet of loops side by side by stepping their clocks, and cuts the sheet into one file per loop. */
async function film(page: any, sheet: typeof loops): Promise<void> {
  await page.setContent(`<style>*{margin:0}body{display:grid;grid-template-columns:repeat(${SIDE},${SIZE}px);grid-auto-rows:${SIZE}px;align-content:start}svg{display:block;width:${SIZE}px;height:${SIZE}px;overflow:hidden}</style>${sheet.map(l => l.svg).join('')}`);
  await page.evaluate(() => { const w = globalThis as any; w.svgs = [...w.document.querySelectorAll('body > svg')]; w.svgs.forEach((s: any) => s.pauseAnimations()); });
  const cuts = sheet.map((l, i) => `[s${i}]crop=${SIZE}:${SIZE}:${(i % SIDE) * SIZE}:${Math.floor(i / SIDE) * SIZE},trim=end_frame=${l.frames},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v${i}]`);
  const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-',
    '-filter_complex', `[0:v]split=${sheet.length}${sheet.map((_, i) => `[s${i}]`).join('')};${cuts.join(';')}`,
    ...sheet.flatMap((l, i) => ['-map', `[v${i}]`, '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '23', '-threads', '1',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', `${out}/${l.id}.mp4`])], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = once(ffmpeg, 'close');
  for (let f = 0, last = Math.max(...sheet.map(l => l.frames)); f < last; f++) {
    // The second time round, so parts that start late are already in their looping state.
    await page.evaluate((times: number[]) => { const w = globalThis as any; w.svgs.forEach((s: any, i: number) => s.setCurrentTime(times[i])); return new Promise(done => w.requestAnimationFrame(done)); },
      sheet.map(l => l.seconds * (1 + (f % l.frames) / l.frames)));
    if (!ffmpeg.stdin.write(await page.screenshot())) await once(ffmpeg.stdin, 'drain');
  }
  ffmpeg.stdin.end();
  if ((await closed)[0]) throw new Error('ffmpeg failed on ' + sheet.map(l => l.id).join(' '));
}

// Playwright is not a dependency of the app, so it is looked up where it is installed.
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(), sheets: (typeof loops)[] = [];
const lead = loops.filter(l => FIRST.includes(l.id)), rest = loops.filter(l => !FIRST.includes(l.id)).sort((a, b) => a.frames - b.frames);
for (const group of [lead, rest]) for (let i = 0; i < group.length; i += SIDE * SIDE) sheets.push(group.slice(i, i + SIDE * SIDE));
let next = 0, finished = 0;
await Promise.all(Array.from({ length: WORKERS }, async () => {
  const page = await browser.newPage({ viewport: { width: SIDE * SIZE, height: SIDE * SIZE } });
  while (next < sheets.length) {
    const sheet = sheets[next++];
    await film(page, sheet);
    finished += sheet.length;
    console.log(`${finished} of ${loops.length}`);
  }
}));
await browser.close();
const files = loops.map(l => ({ id: l.id, file: l.id + '.mp4', seconds: l.frames / FPS, frames: l.frames, bytes: statSync(`${out}/${l.id}.mp4`).size }));
const bytes = files.reduce((n, f) => n + f.bytes, 0);
writeFileSync(out + '/index.json', JSON.stringify({ version: 1, count: files.length, size: SIZE, fps: FPS, codec: 'h264', bytes, loops: files }, null, 1));
console.log(`${files.length} loops, ${(bytes / 1e6).toFixed(1)} MB in ${out}`);
