// Sound terms: the picture shows what the sound does; build-sounds.ts makes the matching clip.
import { loop } from '../engine.ts';
import { clamp, k, lerp, rep, shake } from '../motion.ts';
import { C } from '../palette.ts';
import { box, circ, g, ground, line, path, rect, tower } from '../parts.ts';

/** Bars across the bottom that light up as the sound passes. */
const meter = (level: (u: number) => number, a: number, b: number, color: string) => rep(25, i => { const u = i / 24, hgt = 8 + 62 * level(u); return box(9, +hgt.toFixed(1), t => (t >= lerp(a, b, u) && t < 0.96 ? color : C.navy3), { x: 32 + i * 14, y: 346, rx: 4.5 }); });

export default [
  loop('whoosh', 1.6, C.navy, 0.42, () => {
    const at = (t: number) => k([0.05, -90], [0.8, 560, 'sine'])(t), a = (u: number) => Math.exp(-(((u - 0.5) / 0.17) ** 2));
    return [...meter(a, 0.1, 0.75, C.yellow),
      ...rep(5, i => line('M0 0H-1', [C.sky, C.cream, C.sky, C.yellow, C.cream][i], [10, 6, 14, 7, 9][i], { y: 112 + i * 30, x: 0, d: (t: number) => { const x = at(t - 0.015 * (i % 3)), L = 210 * Math.sin(clamp((t - 0.05) / 0.75) * Math.PI); return `M${(x - 26).toFixed(1)} 0H${(x - 30 - L * (0.7 + (i % 2) * 0.4)).toFixed(1)}`; } })),
      g({ x: at, y: 172 }, path('M58 0L-26 -46L-8 0L-26 46Z', C.pink))];
  }),

  loop('riser', 4, C.navy, 0.72, () => {
    const u = (t: number) => clamp((t - 0.04) / 0.82), wave = (t: number) => 'M' + rep(61, i => { const q = i / 60, p = Math.min(q, 1), amp = 5 + 58 * p * p; return `${(24 + q * 352).toFixed(1)} ${(286 - 150 * p * p + Math.sin((p * 6 + p * p * p * 50) - t * 60) * amp * 0.55).toFixed(1)}`; }).join('L');
    const q = (t: number) => (t < 0.86 ? Math.sin(t * 300) * 5 * u(t) ** 3 : 0);
    return [g({ x: q }, g({ clip: g({}, rect(0, 0, t => 24 + u(t) * 352, 400, '#fff')) }, line(wave, C.yellow, 9)),
      circ(t => 13 + u(t) * 17, C.pink, { x: t => 24 + u(t) * 352 - 10, y: t => 286 - 150 * u(t) ** 2 }), path('M24 372H376V330Z', C.navy2), g({ clip: g({}, rect(0, 300, t => 24 + u(t) * 352, 100, '#fff')) }, path('M24 372H376V330Z', C.pink))),
      rect(0, 0, 400, 400, C.cream, { o: k([0.855, 0], [0.86, 1], [0.97, 0, 'out']) })];
  }),

  loop('subdrop', 3, C.pink, 0.3, () => {
    const hit = 0.2, q = shake(hit, 0.5, 13, 6);
    return [g({ y: q }, ground(270, C.navy),
      // The wave starts tight and stretches out as the pitch falls through the floor.
      line(t => { const u = clamp((t - hit) / 0.66), a = Math.sin(Math.PI * Math.min(1, u * 1.0)) * 46 * (1 - u * 0.4); return 'M' + rep(41, i => { const x = i / 40 - 0.5, env = Math.cos(x * Math.PI); return `${(200 + x * 380).toFixed(1)} ${(332 + Math.cos(x * lerp(50, 7, Math.sqrt(u))) * a * env).toFixed(1)}`; }).join('L'); }, C.yellow, 10),
      ...rep(3, i => circ(t => 60 + 250 * clamp((t - hit - i * 0.07) / 0.4), 'none', { x: 200, y: 270, stroke: C.yellow, 'stroke-width': t => 16 * (1 - clamp((t - hit - i * 0.07) / 0.4)), o: t => (t > hit + i * 0.07 ? 1 : 0) })),
      g({ x: 200, y: k([0.06, -90], [hit, 270, 'in'], [0.84, 270], [0.98, 480, 'in']), sy: k([hit - 0.01, 1.1], [hit + 0.02, 0.72], [hit + 0.12, 1, 'back']), sx: k([hit - 0.01, 0.95], [hit + 0.02, 1.25], [hit + 0.12, 1, 'back']) }, circ(66, C.cream, { y: -66 }), g({ y: -66 }, circ(66, 'none', { stroke: C.navy, 'stroke-width': 9 }), line('M-30 -34A46 46 0 0 1 4 -46', C.yellow, 10))))];
  }),

  loop('doppler', 4, C.sky, 0.36, () => {
    // Rings leave the siren at an even beat. Ahead they bunch up (high); behind they spread out (low).
    const x = (t: number) => lerp(-130, 530, t), born = rep(22, i => i / 22);
    return [...rep(4, i => tower(80, 90 + (i % 2) * 40, C.navy3, C.yellow, { x: 50 + i * 104, y: 262 })), ground(258, C.navy2), rect(0, 326, 400, 80, C.navy),
      ...born.map(b => circ(t => Math.max(0, (t - b) * 1010), 'none', { x: x(b), y: 212, stroke: C.pink, 'stroke-width': 6, o: t => (t > b ? clamp(1 - (t - b) * 3.6) : 0) })),
      g({ x, y: 326 }, path('M-74 0V-62Q-74 -72 -64 -72H34L66 -38Q76 -34 76 -20V0Z', C.white), rect(-74, -28, 150, 11, C.pink), path('M32 -62L54 -36H32Z', C.navy), rect(-52, -58, 9, 25, C.pink), rect(-60, -50, 25, 9, C.pink), box(26, 15, t => ((t * 16) % 1 < 0.5 ? C.pink : C.yellow), { y: -80, rx: 5 }), ...[-42, 44].map(q => g({ x: q }, circ(17, C.night), circ(7, C.cream)))),
      // One listener, standing still.
      g({ x: 200, y: 392 }, path('M-34 10Q-34 -26 0 -26T34 10Z', C.yellow), circ(21, C.skin, { y: -40 }), path('M-23 -40a23 23 0 0 1 46 0q-23 -14 -46 0z', C.orange), circ(5, C.skin2, { x: -21, y: -36 }), circ(5, C.skin2, { x: 21, y: -36 }))];
  }),
];
