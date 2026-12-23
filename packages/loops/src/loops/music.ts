// Music terms: made to run exactly as long as the matching clip from build-sounds.ts.
import { loop } from '../engine.ts';
import { clamp, k, lerp, on, rep, shake } from '../motion.ts';
import { C } from '../palette.ts';
import { block, box, circ, g, house, path, line, person, rect, star, text } from '../parts.ts';

const pulse = (beats: number, fall = 0.7) => (t: number) => Math.max(0, 1 - ((t * beats) % 1) / fall) ** 2;

export default [
  loop('beatsync', 4, C.navy, 0.02, () => {
    // 120 bpm, eight beats. Every cut lands on one.
    const shot = (i: number) => on(i / 8, (i + 1) / 8), p = pulse(8), zoom = { x: 200, y: 158, s: (t: number) => 1 + p(t) * 0.14 };
    const views = [
      () => [rect(0, 0, 400, 316, C.yellow), g(zoom, star(8, 110, 58, C.pink))],
      () => [rect(0, 0, 400, 316, C.pink), g(zoom, person({ y: 130, s: 1.6 }, { armL: -150, armR: 150, legL: -14, legR: 14 }, { top: C.yellow }))],
      () => [rect(0, 0, 400, 316, C.sky), g(zoom, house({ y: 90, s: 1.7 }))],
      () => [rect(0, 0, 400, 316, C.cream), g(zoom, circ(98, C.navy), circ(34, C.pink), circ(9, C.cream))],
      () => [rect(0, 0, 400, 316, C.teal), g(zoom, box(170, 170, C.yellow, { rx: 34, r: 45 }))],
      () => [rect(0, 0, 400, 316, C.orange), g(zoom, person({ y: 130, s: 1.6 }, { armL: -60, armR: 150, legL: -30, legR: 10 }, { top: C.navy2, legs: C.cream }))],
      () => [rect(0, 0, 400, 316, C.navy3), g(zoom, text('GO', 150, C.cream, { y: 54 }))],
      () => [rect(0, 0, 400, 316, C.pink2), g(zoom, path('M0 84C-150 -14 -78 -112 0 -50C78 -112 150 -14 0 84Z', C.cream))]];
    return [...views.map((v, i) => g({ o: shot(i) }, ...v())), rect(0, 316, 400, 90, C.navy),
      ...rep(8, i => g({ x: 38 + i * 46.3, y: 358 }, circ(10, t => (Math.floor(t * 8) === i ? C.yellow : C.navy3), { s: t => (Math.floor(t * 8) === i ? 1 + p(t) * 1 : 1) }))), rect(-2, 326, 4, 64, C.pink, { x: t => 38 + Math.min(7.9, t * 8) * 46.3 })];
  }),

  loop('sidechain', 4, C.navy, 0.03, () => {
    // Each kick shoves the music down; it swells back before the next one.
    const p = pulse(8, 0.62), duck = (t: number) => 1 - 0.8 * p(t);
    return [...rep(15, i => { const a = 60 + Math.abs(Math.sin(i * 1.9) * 78) + (i % 4) * 9; return box(15, a * 1.55, C.sky, { x: 32 + i * 24, y: 136, rx: 7.5, sy: t => duck(t) * (0.92 + 0.08 * Math.sin(t * 50 + i)) }); }),
      g({ x: 200, y: 322 }, circ(62, C.orange, { s: t => 1 + p(t) * 0.2 }), circ(47, C.yellow, { s: t => 1 + p(t) * 0.24 }), circ(17, C.navy, { s: t => 1 + p(t) * 0.5 })),
      ...[-1, 1].map(s => g({ x: t => 200 + s * (92 + p(t) * 24), y: 322, o: t => 0.15 + p(t) * 0.85 }, line(`M0 -28Q${s * 15} 0 0 28M${s * 22} -40Q${s * 42} 0 ${s * 22} 40`, C.yellow, 8)))];
  }),

  loop('bassdrop', 6, t => (t < 0.5 ? C.navy : t < 0.56 ? C.night : Math.floor((t - 0.56) * 12) % 2 ? C.pink : C.yellow), 0.57, () => {
    // Build, one beat of nothing, then everything at once.
    const drop = 0.5625, b = (t: number) => (t < drop ? 0 : Math.max(0, 1 - (((t - drop) * 12) % 1) / 0.7) ** 2), up = (t: number) => clamp(t / 0.5), q = shake(drop, 0.14, 18, 2);
    const count = (t: number) => { const u = up(t), n = u < 0.5 ? 8 : 16; return t < 0.5 ? Math.max(0, 1 - ((u * n) % 1) * 1.6) : 0; };
    return [g({ x: q, y: t => q(t) * 0.7 },
      g({ x: 200, y: 200, o: t => (t >= drop ? 1 : 0), r: t => (t - drop) * 120 }, ...rep(12, i => g({ r: i * 30 }, path('M0 0L-38 -330H38Z', C.cream, { o: 0.55 })))),
      g({ o: on(0, 0.5) }, ...rep(12, i => block(24, 300, i % 2 ? C.navy3 : C.sky, { x: 35 + i * 30, y: 400, rx: 6, sy: t => clamp(up(t) * 1.3 - i * 0.02, 0.03, 1) * (0.72 + 0.28 * Math.abs(Math.sin(i * 2 + t * 60))) }))),
      g({ x: 200, y: 200, s: t => (t < 0.5 ? lerp(1, 0.42, up(t)) + count(t) * 0.07 : t < drop ? 0.34 : 1.12 + b(t) * 0.3) }, circ(120, C.navy2), circ(106, t => (t < drop ? C.pink : C.navy)), circ(74, t => (t < drop ? C.yellow : C.pink)), circ(28, C.navy, { s: t => 1 + b(t) * 0.5 })))];
  }),
];
