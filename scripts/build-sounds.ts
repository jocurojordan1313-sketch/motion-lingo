// Makes the example sound for every audio term and writes it to apps/web/public/media as mp3.
// Nothing is sampled or licensed: see scripts/sounds/kit.ts. Needs ffmpeg and flite.
// Run: npm run sounds (all), or npm run sounds -- whoosh riser (only those), then npm run loops.
// Each clip lasts exactly as long as its loop. How loud it is over time goes to
// packages/loops/src/levels.json, so the picture can move with the real sound.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loops } from '../packages/loops/src/index.ts';
import { reseed, SR, type Out } from './sounds/kit.ts';
import sounds from './sounds/index.ts';

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url)), media = path('../apps/web/public/media/'), levelsFile = path('../packages/loops/src/levels.json');
const WORKERS = 4, STEPS = 96;

const ffmpeg = (input: Buffer, channels: number, ...args: string[]) => new Promise<string>((done, fail) => {
  const p = spawn('ffmpeg', ['-hide_banner', '-f', 'f32le', '-ar', String(SR), '-ac', String(channels), '-i', '-', ...args]);
  let log = '';
  p.stderr.on('data', d => { log += d; });
  p.on('error', fail).on('close', code => (code ? fail(new Error(log)) : done(log)));
  p.stdin.end(input);
});

async function build(id: string): Promise<[string, number[]]> {
  const loop = loops.find(l => l.id === id);
  if (!loop) throw new Error(`no loop for sound ${id}`);
  reseed(7);
  const made: Out = sounds[id](loop.dur), sides = Array.isArray(made) ? made : [made], n = Math.round(loop.dur * SR), pcm = new Float32Array(n * sides.length);
  let peak = 1e-6;
  sides.forEach((side, c) => { for (let i = 0; i < n; i++) { const v = (side[i] ?? 0) * Math.min(1, i / 200, (n - i) / 900); if (!Number.isFinite(v)) throw new Error(`${id} broke at ${(i / SR).toFixed(2)}s`); pcm[i * sides.length + c] = v; peak = Math.max(peak, Math.abs(v)); } });
  for (let i = 0; i < pcm.length; i++) pcm[i] *= 0.84 / peak;
  const levels = Array.from({ length: STEPS }, (_, k) => { let sum = 0; const from = Math.floor((k * n) / STEPS), to = Math.floor(((k + 1) * n) / STEPS); for (let i = from * sides.length; i < to * sides.length; i++) sum += pcm[i] ** 2; return Math.sqrt(sum / ((to - from) * sides.length)); });
  const top = Math.max(...levels, 1e-6), input = Buffer.from(pcm.buffer);
  // One fixed gain to about -14 LUFS. Automatic levelling would flatten the build of a riser.
  const loud = Number([...(await ffmpeg(input, sides.length, '-af', 'ebur128', '-f', 'null', '-')).matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()![1]);
  await ffmpeg(input, sides.length, '-af', `volume=${Math.min(24, -14 - loud).toFixed(2)}dB,alimiter=limit=0.84:level=false`, '-map_metadata', '-1', '-b:a', '96k', '-y', `${media}${id}.mp3`);
  return [id, levels.map(v => Math.round((v / top) ** 0.6 * 100) / 100)];
}

const asked = process.argv.slice(2), ids = Object.keys(sounds).filter(id => !asked.length || asked.includes(id));
if (!isMainThread) {
  const mine = ids.filter((_, i) => i % WORKERS === workerData), done = [];
  for (const id of mine) done.push(await build(id));
  parentPort!.postMessage(done);
} else {
  const shares = await Promise.all(Array.from({ length: Math.min(WORKERS, ids.length) }, (_, share) => new Promise<[string, number[]][]>((done, fail) => { new Worker(new URL(import.meta.url), { workerData: share, argv: asked }).on('message', done).on('error', fail); })));
  const levels = { ...JSON.parse(readFileSync(levelsFile, 'utf8')), ...Object.fromEntries(shares.flat()) };
  writeFileSync(levelsFile, '{\n' + Object.keys(levels).sort().map(id => `  ${JSON.stringify(id)}: ${JSON.stringify(levels[id])}`).join(',\n') + '\n}\n');
  console.log(`${ids.length} sounds written`);
}
