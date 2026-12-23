// Small vocabulary for writing motion as functions of t, where t runs 0 to 1 across a loop.
export type Fn = (t: number) => number;
export type Ease = (u: number) => number;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const TAU = Math.PI * 2;
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const rep = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));

const ease = {
  lin: (u: number) => u,
  in: (u: number) => u * u * u,
  out: (u: number) => 1 - (1 - u) ** 3,
  io: (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
  sine: (u: number) => (1 - Math.cos(Math.PI * u)) / 2,
  quadIn: (u: number) => u * u,
  quadOut: (u: number) => 1 - (1 - u) ** 2,
  expo: (u: number) => (u >= 1 ? 1 : 1 - 2 ** (-10 * u)),
  back: (u: number) => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2,
  elastic: (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 2 ** (-9 * u) * Math.sin((u * 10 - 0.75) * (TAU / 3)) + 1),
  /** Stay on the old value, then jump at the end. */
  hold: (u: number) => (u >= 1 ? 1 : 0),
} satisfies Record<string, Ease>;
export type EaseName = keyof typeof ease;

/** Keyframes: k([0, 10], [0.3, 80, 'out'], [1, 10]). Each ease describes the move into that key. */
export function k(...keys: [t: number, v: number, e?: EaseName][]): Fn {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1];
      if (t < t1) return lerp(v0, v1, ease[e || 'io']((t - t0) / (t1 - t0)));
    }
    return keys[keys.length - 1][1];
  };
}
/** 1 between a and b, 0 elsewhere, with hard edges. */
export const on = (a: number, b: number): Fn => t => (t >= a && t < b ? 1 : 0);
/** The same motion, later. Wraps around the loop. */
export const late = (f: Fn, by: number): Fn => t => f((((t - by) % 1) + 1) % 1);
/** A wave: mid plus or minus amp, `times` whole cycles per loop. */
export const osc = (mid: number, amp: number, times = 1, phase = 0): Fn => t => mid + amp * Math.sin(TAU * (t * times + phase));

/** Repeatable random numbers from 0 to 1. */
export function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
/** A shake that starts at `at`, lasts `len` and dies away. */
export function shake(at: number, len: number, amp: number, seed = 1): Fn {
  const r = random(seed), v = rep(12, i => (i % 2 ? 1 : -1) * (0.6 + r() * 0.4));
  return t => {
    const u = (t - at) / len;
    if (u < 0 || u >= 1) return 0;
    const i = u * 11, a = Math.floor(i);
    return amp * (1 - u) ** 1.5 * lerp(v[a], v[a + 1] ?? 0, i - a);
  };
}
/** Something on a spring chasing `target`. Settled into a seamless loop before it is read. */
export function spring(target: Fn, dur: number, stiffness: number, damping: number): Fn {
  const n = 600, dt = dur / n, out: number[] = [];
  let x = target(0), v = 0;
  for (let lap = 0; lap < 6; lap++) for (let i = 0; i < n; i++) {
    v += (stiffness * (target(i / n) - x) - damping * v) * dt;
    x += v * dt;
    if (lap === 5) out.push(x);
  }
  return t => { const i = clamp(t, 0, 1) * n, a = Math.floor(i) % n; return lerp(out[a], out[(a + 1) % n], i % 1); };
}
