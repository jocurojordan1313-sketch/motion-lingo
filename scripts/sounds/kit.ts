// A small synthesizer for the example sounds: everything is made from math, plus flite's free voices
// for spoken words. A sound is a Float32Array of samples; a stereo sound is a pair of them.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const SR = 44100, TAU = Math.PI * 2;
export type Buf = Float32Array;
export type Curve = number | ((s: number) => number);
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const at = (c: Curve, s: number) => (typeof c === 'function' ? c(s) : c);
export const len = (b: Buf) => b.length / SR;

let seed = 7;
export const reseed = (n: number) => { seed = n >>> 0; };
export const white = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2147483648 - 1; };
export const chance = () => (white() + 1) / 2;

/** Fills a sound sample by sample. */
export const make = (dur: number, f: (s: number, i: number) => number): Buf => { const b = new Float32Array(Math.max(1, Math.round(dur * SR))); for (let i = 0; i < b.length; i++) b[i] = f(i / SR, i); return b; };
export const silence = (dur: number) => new Float32Array(Math.round(dur * SR));
export const map = (b: Buf, f: (v: number, s: number) => number): Buf => { const o = new Float32Array(b.length); for (let i = 0; i < b.length; i++) o[i] = f(b[i], i / SR); return o; };
export const gain = (b: Buf, g: Curve) => map(b, (v, s) => v * at(g, s));

/** Lays sounds on a timeline: [start in seconds, sound, loudness]. */
export const mix = (dur: number, ...parts: ([number, Buf, number?] | null | false)[]): Buf => {
  const o = silence(dur);
  for (const p of parts) { if (!p) continue; const [t, b, g = 1] = p, a = Math.round(t * SR); for (let i = Math.max(0, -a); i < b.length && a + i < o.length; i++) o[a + i] += b[i] * g; }
  return o;
};
export const many = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));

// Envelopes
/** Fast in, exponential out. `half` is the time constant of the fall. */
export const hit = (fall: number, rise = 0.002) => (s: number) => Math.min(1, s / rise) * Math.exp(-s / fall);
/** Rises over a, holds, and falls over the last b seconds. */
export const pad = (dur: number, a = 0.05, b = 0.1) => (s: number) => Math.min(1, s / a, Math.max(0, dur - s) / b);
/** A bump centered on c. */
export const bump = (c: number, w: number) => (s: number) => Math.exp(-(((s - c) / w) ** 2));
/** Straight lines between [time, value] points. */
export const ramp = (...p: [number, number][]) => (s: number) => { if (s <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (s < p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (s - p[i - 1][0])) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; };

// Tones
export type Shape = 'sine' | 'saw' | 'square' | 'tri' | 'pulse';
const shapes: Record<Shape, (p: number) => number> = { sine: p => Math.sin(p * TAU), saw: p => 2 * p - 1, square: p => (p < 0.5 ? 1 : -1), pulse: p => (p < 0.25 ? 1 : -1), tri: p => 1 - 4 * Math.abs(p - 0.5) };
export const tone = (dur: number, hz: Curve, shape: Shape = 'sine', env: Curve = 1): Buf => { let p = 0; const f = shapes[shape]; return make(dur, s => { p = (p + at(hz, s) / SR) % 1; return f(p) * at(env, s); }); };
export const noise = (dur: number, env: Curve = 1): Buf => make(dur, s => white() * at(env, s));
/** Turns a note name into its pitch: C4, F#3, Bb5. */
export const note = (n: string) => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n)!; return 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]]! + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)) / 12 + Number(m[3]) - 4); };
export const semi = (n: number) => 2 ** (n / 12);

// Filters and effects
const filter = (type: 'low' | 'band' | 'high') => (b: Buf, hz: Curve, q = 0.8): Buf => {
  let lo = 0, bd = 0;
  // Two passes per sample keep it stable at high cutoffs.
  return map(b, (v, s) => { const f = 2 * Math.sin((Math.PI * Math.min(at(hz, s), SR / 4)) / (SR * 2)); let hi = 0; for (let k = 0; k < 2; k++) { lo += f * bd; hi = v - lo - bd / q; bd += f * hi; } return type === 'low' ? lo : type === 'band' ? bd / q : hi; });
};
export const low = filter('low'), band = filter('band'), high = filter('high');
export const drive = (b: Buf, k: number) => map(b, v => Math.tanh(v * k) / Math.tanh(k));
export const crush = (b: Buf, bits: number, hold = 1) => { const q = 2 ** (bits - 1); let last = 0; return b.map((v, i) => (i % hold ? last : (last = Math.round(v * q) / q))); };
export const reverse = (b: Buf) => b.slice().reverse();
/** Plays at another speed, which moves the pitch with it. */
export const speed = (b: Buf, rate: Curve): Buf => { const o: number[] = []; let p = 0; while (p < b.length - 1 && o.length < SR * 20) { const i = Math.floor(p), m = p - i; o.push(b[i] * (1 - m) + b[i + 1] * m); p += Math.max(0.0005, at(rate, o.length / SR)); } return Float32Array.from(o); };
/** Changes the length but not the pitch, by overlapping short grains. */
export const stretch = (b: Buf, k: number, grain = 0.06): Buf => { const G = Math.round(grain * SR), H = Math.round(G / 4), o = new Float32Array(Math.round(b.length * k) + G); for (let p = 0; p < o.length - G; p += H) { const from = Math.round(p / k); for (let i = 0; i < G; i++) o[p + i] += (b[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((i / G) * TAU)) * 0.5; } return o; };
export const pitch = (b: Buf, semis: number) => stretch(speed(b, semi(semis)), semi(semis));
export const cut = (b: Buf, from: number, to = len(b), fade = 0.005): Buf => { const o = b.slice(Math.round(from * SR), Math.round(to * SR)), d = len(o); return gain(o, pad(d, fade, fade)); };
export const echo = (b: Buf, time: number, back: number, tail = 1): Buf => { const o = silence(len(b) + tail), d = Math.round(time * SR); for (let i = 0; i < o.length; i++) o[i] = (b[i] ?? 0) + (i >= d ? o[i - d] * back : 0); return o; };
/** A room. `tail` is how long it rings; `wet` how much of it you hear; `dark` rolls off its highs. */
export const room = (b: Buf, tail: number, wet = 0.4, dark = 5000): Buf => {
  const o = silence(len(b) + tail), src = high(b, 120), combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116], out = new Float32Array(o.length);
  for (const d of combs) { const line = new Float32Array(d), fb = 10 ** ((-3 * d) / SR / tail); let p = 0, damp = 0; for (let i = 0; i < out.length; i++) { const v = line[p]; damp += (v - damp) * clamp(dark / 14000, 0.05, 1); line[p] = (src[i] ?? 0) + damp * fb; out[i] += v / combs.length; p = (p + 1) % d; } }
  for (const d of [225, 556, 441, 341]) { const line = new Float32Array(d); let p = 0; for (let i = 0; i < out.length; i++) { const v = line[p], x = out[i]; line[p] = x + v * 0.5; out[i] = v - x * 0.5; p = (p + 1) % d; } }
  for (let i = 0; i < o.length; i++) o[i] = (b[i] ?? 0) * (1 - wet * 0.5) + out[i] * wet * 1.6;
  return o;
};
/** Follows how loud a sound is, 0 to 1. */
export const follow = (b: Buf, fall = 0.12) => { let e = 0; const k = Math.exp(-1 / (fall * SR)), r = b.map(v => (e = Math.max(Math.abs(v), e * k))), top = r.reduce((a, v) => Math.max(a, v), 1e-6); return (s: number) => (r[Math.round(s * SR)] ?? 0) / top; };
export const level = (b: Buf, to = 1): Buf => { const top = b.reduce((a, v) => Math.max(a, Math.abs(v)), 1e-6); return b.map(v => (v / top) * to); };

// Drums and hits
export const kick = (deep = 48, fall = 0.13) => mix(0.6, [0, tone(0.6, s => deep + 130 * Math.exp(-s * 34), 'sine', hit(fall))], [0, noise(0.01, hit(0.003, 0.0005)), 0.4]);
export const snare = () => mix(0.35, [0, tone(0.2, s => 180 + 60 * Math.exp(-s * 40), 'tri', hit(0.05)), 0.6], [0, high(noise(0.35, hit(0.07)), 1200), 0.6]);
export const hat = (fall = 0.025) => high(noise(fall * 8, hit(fall, 0.0005)), 7500);
export const clap = () => band(noise(0.4, s => (s < 0.03 ? Math.exp(-(s % 0.01) * 200) : Math.exp(-(s - 0.03) * 16))), 1500, 1.2);
export const taiko = (hz = 62, size = 1) => level(mix(1.6, [0, tone(1.6, s => hz + hz * 0.9 * Math.exp(-s * 18), 'sine', hit(0.34 * size))], [0, low(noise(0.3, hit(0.03)), 900), 0.8]));
export const crash = (dur = 2.2, fall = 0.6) => high(mix(dur, [0, noise(dur, hit(fall)), 0.7], ...many(6, i => [0, tone(dur, 3100 + i * 947 + (i % 2) * 313, 'square', hit(fall * 0.7)), 0.05] as [number, Buf, number])), 3200);
export const thud = (hz = 70, fall = 0.09) => mix(0.6, [0, tone(0.6, s => hz + hz * Math.exp(-s * 30), 'sine', hit(fall))], [0, low(noise(0.2, hit(0.03)), 500), 0.8]);
export const snap = (hz = 2600, fall = 0.012) => band(noise(0.12, hit(fall, 0.0003)), hz, 1.4);
/** Air moving past: loudest at the middle. */
export const swoosh = (dur: number, from = 400, top = 3200, q = 1.5, peak = 0.55) => { const e = bump(dur * peak, dur * 0.2); return band(noise(dur, e), s => from + (top - from) * e(s), q); };
/** The falling debris after something breaks. */
export const crumbs = (dur: number, n: number, hz: [number, number], fall = 0.02, seedAt = 5, shape: 'thud' | 'ring' = 'thud') => { reseed(seedAt); return mix(dur + 0.4, ...many(n, i => { const t = dur * (i / n) ** 1.5 + chance() * 0.04, f = hz[0] + (hz[1] - hz[0]) * chance(), g = (1 - i / n) * (0.4 + chance() * 0.6); return [t, shape === 'ring' ? mix(0.4, [0, tone(0.4, f, 'sine', hit(fall * 2.4))], [0, tone(0.4, f * 2.76, 'sine', hit(fall)), 0.5]) : band(noise(0.1, hit(fall)), f, 2), g] as [number, Buf, number]; })); };

// Instruments
/** A bell: a few partials that ring and fade at their own rates. */
export const bell = (hz: number, dur = 1.6, bright = 1) => mix(dur, ...[[1, 1, 1], [2, 0.5, 0.7], [2.76, 0.42, 0.45], [5.4, 0.25, 0.22], [8.9, 0.12, 0.12]].map(([m, g, f]) => [0, tone(dur, hz * m, 'sine', hit(dur * 0.3 * f, 0.001)), m > 1 ? g * bright : g] as [number, Buf, number]));
export const piano = (hz: number, dur = 1.4, soft = 1) => low(mix(dur, ...many(7, i => [0, tone(dur, hz * (i + 1) * (1 + 0.0004 * i * i), 'sine', s => hit(dur * (0.42 / (1 + i * 0.5)), 0.004)(s) * Math.min(1, (dur - s) * 20)), 0.8 ** i / (i + 1)] as [number, Buf, number])), 5200 / soft);
/** A plucked string. */
export const pluck = (hz: number, dur = 1.2, bright = 0.5) => { const n = Math.round(SR / hz), l = many(n, () => white()); let p = 0; return make(dur, s => { const v = l[p], q = (p + 1) % n; l[p] = (v * bright + l[q] * (1 - bright)) * 0.997; p = q; return v * Math.min(1, (dur - s) * 30); }); };
const ens = (hz: number, dur: number, cutoff: Curve, env: Curve, voices = 5, wide = 0.006, vib = 5) => low(mix(dur, ...many(voices, i => [0, tone(dur, s => hz * (1 + (i - (voices - 1) / 2) * wide * 0.5 + 0.004 * Math.sin(s * TAU * (vib + i * 0.23) + i)), 'saw', env), 1 / voices] as [number, Buf, number])), cutoff);
export const strings = (hz: number, dur: number, a = 0.25, b = 0.4, bright = 2400) => ens(hz, dur, bright, pad(dur, a, b));
/** Bows shaking fast on one note. */
export const tremolo = (hz: number, dur: number, env: Curve = 1, rate = 13) => gain(ens(hz, dur, 3400, env), s => 0.55 + 0.45 * Math.sin(s * TAU * rate));
export const brass = (hz: number, dur: number, a = 0.05, b = 0.2, bright = 1) => ens(hz, dur, s => 300 + 2600 * bright * Math.min(1, s / (a * 1.6)) * (0.6 + 0.4 * Math.exp(-s * 2)), pad(dur, a, b), 3, 0.004, 4.6);
export const flute = (hz: number, dur: number) => mix(dur, [0, tone(dur, s => hz * (1 + 0.006 * Math.sin(s * TAU * 5.4) * Math.min(1, s * 4)), 'sine', pad(dur, 0.04, 0.08))], [0, tone(dur, hz * 2, 'sine', pad(dur, 0.05, 0.08)), 0.18], [0, band(noise(dur, pad(dur, 0.02, 0.08)), hz * 2, 3), 0.06]);
export const bass = (hz: number, dur: number) => low(tone(dur, hz, 'saw', s => hit(dur * 0.5, 0.004)(s) * Math.min(1, (dur - s) * 40)), s => 240 + 1400 * Math.exp(-s * 9), 1.4);
export const lead = (hz: Curve, dur: number, shape: Shape = 'square') => low(tone(dur, hz, shape, pad(dur, 0.005, 0.03)), 3200);
const VOWELS: Record<string, [number, number, number]> = { a: [730, 1090, 2440], e: [530, 1840, 2480], i: [270, 2290, 3010], o: [570, 840, 2410], u: [300, 870, 2240] };
/** A singing or groaning throat: a buzz shaped into a vowel. */
export const throat = (hz: Curve, dur: number, vowel: string | ((s: number) => string), env: Curve = 1, rough = 0): Buf => { const src = mix(dur, [0, tone(dur, s => at(hz, s) * (1 + rough * white() * 0.4), 'saw', env)], [0, noise(dur, s => at(env, s) * (0.04 + rough * 0.3))]); const v = (s: number) => VOWELS[typeof vowel === 'function' ? vowel(s) : vowel]; return mix(dur, ...[0, 1, 2].map(i => [0, band(src, s => v(s)[i], 7), [1, 0.6, 0.3][i]] as [number, Buf, number])); };
export const choir = (hz: number, dur: number, vowel = 'a', a = 0.4) => mix(dur, ...many(4, i => [0, throat(s => hz * (1 + (i - 1.5) * 0.007 + 0.006 * Math.sin(s * TAU * (4.7 + i * 0.4) + i)), dur, vowel, pad(dur, a, 0.4)), 0.3] as [number, Buf, number]));
export const chord = (names: string, f: (hz: number) => Buf) => { const b = names.split(' ').map(n => f(note(n))); return mix(Math.max(...b.map(len)), ...b.map(x => [0, x, 1 / Math.sqrt(b.length)] as [number, Buf, number])); };
/** Plays notes in a row: "C4 E4 - G4", one per step; "-" rests. */
export const tune = (names: string, step: number, f: (hz: number) => Buf): Buf => { const n = names.trim().split(/\s+/); return mix(n.length * step + 1.5, ...n.map((x, i) => (x === '-' ? null : [i * step, f(note(x)), 1] as [number, Buf, number]))); };
/** A drum pattern: one letter per step. k kick, s snare, c clap, h hat, o open hat. */
export const drums = (dur: number, step: number, ...rows: string[]): Buf => { const kit: Record<string, Buf> = { k: kick(), s: snare(), c: clap(), h: gain(hat(), 0.4), o: gain(hat(0.09), 0.4) }; return mix(dur, ...rows.flatMap(row => many(Math.ceil(dur / step), i => { const c = row[i % row.length]; return kit[c] ? [i * step, kit[c], 0.8] as [number, Buf, number] : null; }))); };

// Places
export const wind = (dur: number, from = 300, to = 900, q = 3) => { const w = (s: number) => 0.5 + 0.3 * Math.sin((s / dur) * TAU * 2) + 0.2 * Math.sin((s / dur) * TAU * 3 + 1); return gain(band(noise(dur), s => from + (to - from) * w(s), q), s => 0.35 + 0.65 * w(s)); };
export const rainfall = (dur: number, heavy = 1, bright = 6000) => mix(dur, [0, low(high(noise(dur), 900), bright), 0.22 * heavy], ...many(Math.round(dur * 60 * heavy), () => [chance() * dur, band(noise(0.03, hit(0.004)), 1500 + chance() * 4500, 4), 0.2 + chance() * 0.5] as [number, Buf, number]));
export const sea = (dur: number, waves = 2) => low(gain(noise(dur), s => 0.14 + 0.86 * Math.max(0, Math.sin((s / dur) * TAU * waves - 1.2)) ** 2), s => 600 + 2600 * Math.max(0, Math.sin((s / dur) * TAU * waves - 1.2)) ** 2);
export const bird = (hz = 3200, n = 4) => mix(n * 0.11 + 0.2, ...many(n, i => [i * 0.11, tone(0.08, s => hz + 900 * Math.sin(s * 60 + i), 'sine', pad(0.08, 0.01, 0.03)), 0.7] as [number, Buf, number]));
export const cricket = (dur: number) => gain(tone(dur, 4300, 'sine'), s => (s % 0.5 < 0.22 ? Math.max(0, Math.sin((s % 0.5) * TAU * 32)) : 0));
export const drip = (hz = 900) => tone(0.12, s => hz + 900 * s * 10, 'sine', hit(0.03));
export const bubble = (hz = 400) => tone(0.09, s => hz * (1 + s * 9), 'sine', pad(0.09, 0.01, 0.04));
export const engine = (dur: number, hz: Curve, bright = 420) => low(mix(dur, [0, tone(dur, hz, 'saw')], [0, tone(dur, s => at(hz, s) * 0.5, 'square'), 0.6], [0, noise(dur), 0.15]), bright);
export const horn = (dur = 0.4, hz = 400) => low(mix(dur, [0, tone(dur, hz, 'saw', pad(dur, 0.01, 0.04))], [0, tone(dur, hz * 1.26, 'saw', pad(dur, 0.01, 0.04)), 0.8]), 2200);
export const siren = (dur: number, a = 560, b = 860, every = 1.6) => low(tone(dur, s => a + (b - a) * (0.5 - 0.5 * Math.cos((s / every) * TAU)), 'square'), 1800);
export const step = (kind: 'wood' | 'gravel' | 'snow' | 'metal' = 'wood') => (kind === 'wood' ? mix(0.25, [0, thud(110, 0.03), 0.9], [0.05, snap(1800, 0.008), 0.35]) : kind === 'metal' ? mix(0.5, [0, bell(420, 0.5), 0.4], [0, thud(130, 0.03), 0.7]) : crumbs(kind === 'snow' ? 0.2 : 0.14, kind === 'snow' ? 40 : 16, kind === 'snow' ? [900, 2200] : [1400, 5200], kind === 'snow' ? 0.006 : 0.008, 3));
export const rustle = (dur = 0.4) => band(gain(noise(dur, pad(dur, 0.05, 0.15)), s => 0.4 + 0.6 * Math.abs(Math.sin(s * 47) * Math.sin(s * 83))), 3800, 0.9);
export const key = () => mix(0.12, [0, snap(3200, 0.005), 0.8], [0.045, snap(1900, 0.006), 0.45], [0, thud(210, 0.01), 0.3]);
export const crackle = (dur: number, n = 40, seedAt = 9) => { reseed(seedAt); return mix(dur, [0, low(high(noise(dur), 1500), 7000), 0.02], ...many(Math.round(n * dur), () => [chance() * dur, snap(1800 + chance() * 3000, 0.0015), 0.15 + chance() ** 3 * 0.9] as [number, Buf, number])); };

// Spoken words
const said = new Map<string, Buf>();
export type Speaker = 'slt' | 'rms' | 'awb';
/** Speaks with flite (free voices). slt is a woman; rms and awb are men. */
export const say = (words: string, who: Speaker = 'slt', pace = 1): Buf => {
  const id = `${who}|${pace}|${words}`;
  if (!said.has(id)) {
    const dir = mkdtempSync(join(tmpdir(), 'say-')), file = join(dir, 'a.f32'), wav = join(dir, 'a.wav');
    const run = (cmd: string, args: string[]) => { const r = spawnSync(cmd, args); if (r.status !== 0) throw new Error(`${cmd} failed (is it installed?): ${r.error?.message ?? r.stderr}`); };
    try {
      run('flite', ['-voice', who, '--setf', `duration_stretch=${1 / pace}`, '-t', words, '-o', wav]);
      run('ffmpeg', ['-y', '-i', wav, '-ar', String(SR), '-ac', '1', '-f', 'f32le', file]);
      const raw = readFileSync(file), b = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
      const loud = b.reduce((a, v) => Math.max(a, Math.abs(v)), 0), first = b.findIndex(v => Math.abs(v) > loud * 0.03), last = b.findLastIndex(v => Math.abs(v) > loud * 0.02);
      said.set(id, level(b.slice(Math.max(0, first - 200), last + 800)));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
  return said.get(id)!;
};
/** Many voices at once, none of them clear. */
export const babble = (dur: number, n = 9) => mix(dur, ...many(n, i => { const b = say(['rhubarb and custard, you know how it is with that', 'and then I said to her, no, really, that is what happened', 'well we could go there on a Sunday I suppose, if the weather holds'][i % 3], (['slt', 'rms', 'awb'] as const)[i % 3], 0.95 + (i % 4) * 0.07), s = speed(b, 0.88 + ((i * 7) % 5) * 0.06); return [-(i * 0.43) % 2, mix(dur + 2, [0, s], [len(s) + 0.1, s]), 0.5] as [number, Buf, number]; }));
/** Through a small speaker: phone, radio, megaphone. */
export const tiny = (b: Buf, lo = 450, hi = 2900, dirt = 2) => drive(low(low(high(high(b, lo), lo), hi), hi), dirt);
export type Out = Buf | [Buf, Buf];
/** Places a sound left (-1) to right (1); the place may move. */
export const place = (b: Buf, where: Curve): [Buf, Buf] => [map(b, (v, s) => v * Math.cos(((at(where, s) + 1) * Math.PI) / 4)), map(b, (v, s) => v * Math.sin(((at(where, s) + 1) * Math.PI) / 4))];
export const both = (...p: [Buf, Buf][]): [Buf, Buf] => [0, 1].map(c => mix(Math.max(...p.map(x => len(x[0]))), ...p.map(x => [0, x[c]] as [number, Buf]))) as [Buf, Buf];
