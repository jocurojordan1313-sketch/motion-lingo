// Makes the example sounds for audio terms from scratch (no samples, nothing licensed) and writes
// them to apps/web/public/media as mp3. Needs ffmpeg. Run: npm run sounds, then npm run loops.
// Each clip lasts exactly as long as its loop, and its big moment lands on the same frame.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loops } from '../packages/loops/src/index.ts';

const SR = 44100, TAU = Math.PI * 2;
const out = fileURLToPath(new URL('../apps/web/public/media/', import.meta.url));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let seed = 7;
const noise = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2147483648 - 1; };

/** An oscillator whose pitch may change; keeps its phase so sweeps stay clean. */
const osc = (shape: (p: number) => number) => { let p = 0; return (hz: number) => { p = (p + hz / SR) % 1; return shape(p); }; };
const sine = () => osc(p => Math.sin(p * TAU)), saw = () => osc(p => 2 * p - 1), square = () => osc(p => (p < 0.5 ? 1 : -1));
/** Resonant filter with a cutoff that can move. */
const filter = (type: 'low' | 'band' | 'high') => {
  let lo = 0, bd = 0;
  return (x: number, hz: number, q = 1) => { const f = 2 * Math.sin((Math.PI * Math.min(hz, SR / 6.5)) / SR); lo += f * bd; const hi = x - lo - bd / q; bd += f * hi; return type === 'low' ? lo : type === 'band' ? bd : hi; };
};
const since = (s: number, at: number) => s - at;
const kick = () => { const o = sine(); return (d: number) => (d < 0 || d > 0.4 ? 0 : o(48 + 130 * Math.exp(-d * 34)) * Math.exp(-d * 9) + (d < 0.004 ? 0.4 : 0)); };
const hat = () => { const f = filter('high'); return (d: number, len = 0.04) => f(noise(), 6500) * (d >= 0 && d < 0.2 ? Math.exp(-d / len) : 0); };
const clap = () => { const f = filter('band'); return (d: number) => f(noise(), 1500, 1.4) * (d >= 0 && d < 0.3 ? Math.exp(-d * 17) : 0); };
/** The time since the last beat at 120 bpm. */
const beat = (s: number, every = 0.5) => s % every;

type Voice = (s: number, dur: number) => number;
const sounds: Record<string, () => Voice> = {
  whoosh() { const a = filter('band'), b = filter('low'); return s => { const e = Math.exp(-(((s - 0.68) / 0.2) ** 2)); return b(a(noise(), 350 + 2600 * e, 1.6), 5200) * e; }; },
  riser() {
    const v = [saw(), saw(), saw()], f = filter('low'), n = filter('band'), end = 3.44;
    return s => { const u = clamp(s / end); if (s >= end) return 0; const hz = 110 * 2 ** (u * u * 3); return (f((v[0](hz) + v[1](hz * 1.006) + v[2](hz * 1.5)) / 3, 300 + 6000 * u * u, 1.5) * 0.7 + n(noise(), 700 + 5200 * u, 2) * 0.55 * u) * (0.12 + 0.88 * u * u) * (1 - 0.35 * u * (Math.sin(s * TAU * (4 + 12 * u)) > 0 ? 1 : 0)); };
  },
  subdrop() { const o = sine(), h = sine(), c = filter('low'); return s => { const d = since(s, 0.6); if (d < 0) return 0; const hz = 30 + 78 * Math.exp(-d * 2.1), e = Math.min(1, d * 200) * Math.exp(-d * 1.5); return (Math.tanh(o(hz) * 1.8) * 0.8 + h(hz * 2) * 0.22) * e + c(noise(), 900) * Math.exp(-d * 30) * 0.7; }; },
  doppler() {
    const o = square(), f = filter('low'), eng = saw(), g = filter('low');
    return s => { const v = 62, x = (s - 2) * v, off = 14, r = Math.hypot(x, off), toward = (-x / r) * v, bend = 343 / (343 - toward), near = off / r, hi = Math.floor(s / 0.42) % 2; return (f(o((hi ? 760 : 570) * bend), 2400) * 0.5 + g(eng(92 * bend), 500) * 0.4) * near ** 0.8; };
  },
  beatsync() { const k = kick(), h = hat(), c = clap(), b = square(), f = filter('low'), notes = [55, 55, 65.4, 73.4]; return s => { const d = beat(s), n = notes[Math.floor(s) % 4]; return k(d) * 0.9 + h(beat(s + 0.25)) * 0.35 + c(beat(s + 0.5, 1)) * 0.7 + f(b(n * 2), 900 * Math.exp(-beat(s, 0.25) * 9) + 120, 2) * 0.22; }; },
  sidechain() { const k = kick(), v = [110, 164.8, 220, 277.2, 329.6].map(hz => [saw(), saw(), hz] as const), f = filter('low'); return s => { const d = beat(s), duck = 1 - 0.92 * Math.max(0, 1 - d / 0.31) ** 2; return k(d) * 0.85 + f(v.reduce((a, [x, y, hz]) => a + x(hz) + y(hz * 1.005), 0) / 10, 2600) * duck * 0.75; }; },
  bassdrop() {
    const k = kick(), sn = clap(), c = clap(), h = hat(), up = saw(), f = filter('low'), n = filter('band'), w = [saw(), saw(), square()], g = filter('low'), sub = sine(), crash = filter('high'), at = 3.375;
    return s => {
      if (s < 3) { const u = s / 3, every = u < 0.5 ? 0.1875 : 0.09375; return sn(s % every) * (0.15 + 0.5 * u) + f(up(110 * 2 ** (u * 2)), 300 + 5000 * u * u) * 0.35 * u + n(noise(), 800 + 5000 * u, 2) * 0.3 * u; }
      const d = s - at; if (d < 0) return 0;
      const b = d % 0.5, note = [55, 55, 65.4, 49][Math.floor(d / 0.5) % 4], wob = 250 + 2300 * (0.5 + 0.5 * Math.cos(d * TAU * 4));
      return k(b) * 0.95 + c((d + 0.5) % 1) * 0.7 + h((d + 0.25) % 0.5) * 0.3 + Math.tanh(g((w[0](note) + w[1](note * 1.01) + w[2](note * 2)) / 3, wob, 2.4) * 2) * 0.5 * (1 - 0.7 * Math.exp(-b * 9)) + sub(note) * 0.35 + crash(noise(), 5000) * Math.exp(-d * 2.4) * 0.4;
    };
  },
};

for (const [id, make] of Object.entries(sounds)) {
  const loop = loops.find(l => l.id === id);
  if (!loop) throw new Error(`no loop for sound ${id}`);
  const voice = make(), n = Math.round(loop.dur * SR), pcm = new Float32Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) { pcm[i] = voice(i / SR, loop.dur) * Math.min(1, i / 200, (n - i) / 900); peak = Math.max(peak, Math.abs(pcm[i])); }
  for (let i = 0; i < n; i++) pcm[i] *= 0.84 / peak;
  const input = Buffer.from(pcm.buffer), from = ['-hide_banner', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', '-'];
  const ffmpeg = (...args: string[]) => { const r = spawnSync('ffmpeg', [...from, ...args], { input }); if (r.status !== 0) throw new Error(r.error?.message || String(r.stderr)); return String(r.stderr); };
  // One fixed gain to about -14 LUFS. Automatic levelling would flatten the build of a riser.
  const loud = Number([...ffmpeg('-af', 'ebur128', '-f', 'null', '-').matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()![1]);
  ffmpeg('-af', `volume=${(-14 - loud).toFixed(2)}dB,alimiter=limit=0.84:level=false`, '-b:a', '96k', '-y', `${out}${id}.mp3`);
  console.log(`${id}.mp3 ${loop.dur}s`);
}
