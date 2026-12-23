// The terms the coach suggests most, across every category.
import { loop, type Kid, type Props } from '../engine.ts';
import { clamp, k, lerp, on, random, rep, shake, TAU, type Fn } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { block, box, buddy, bust, circ, curve, dashed, drawn, eyes, g, ground, house, line, oval, path, person, photo, poly, rect, star, stride, text, tower, trace, tree, window_ } from '../parts.ts';

const day = (...more: Kid[]) => g({}, rect(-40, -40, 480, 480, C.sky), circ(36, C.yellow, { x: 310, y: 84 }), ground(290, C.teal), tree({ x: 70, y: 304, s: 1.4 }, C.navy2), house({ x: 210, y: 306, s: 1.5 }), ...more);
const night = (...more: Kid[]) => g({}, rect(-40, -40, 480, 480, C.navy), circ(34, C.cream, { x: 92, y: 80 }), ...rep(5, i => tower(74, 130 + ((i * 67) % 120), i % 2 ? C.navy2 : C.navy3, C.yellow, { x: 34 + i * 84, y: 330 })), ground(326, C.pink), ...more);
const run = (steps: number) => stride(steps, 34, 60);

export default [
  loop('skeleton', 4, C.sky, 0.3, () => {
    const ready = k([0.7, 0], [0.76, 1], [0.96, 1], [1, 0]), grey = C.cream2;
    const bones = (c: string) => g({}, box(228, 124, c, { x: 200, y: 144, rx: 14 }), circ(24, c, { x: 112, y: 246 }), rect(150, 230, 150, 13, c, { rx: 6 }), rect(150, 254, 100, 13, c, { rx: 6 }), rect(88, 290, 224, 13, c, { rx: 6 }), rect(88, 314, 170, 13, c, { rx: 6 }));
    return [box(272, 316, C.cream, { x: 200, y: 200, rx: 24 }), bones(grey),
      g({ clip: bones('#ffffff') }, rect(0, 0, 90, 460, C.white, { x: t => -160 + ((t * 2.8) % 1) * 620, y: -20, r: 16, o: 0.85 })),
      g({ o: ready }, photo_(86, 82, 228, 124), circ(24, C.pink, { x: 112, y: 246 }), rect(150, 230, 150, 13, C.navy, { rx: 6 }), rect(150, 254, 100, 13, C.navy3, { rx: 6 }), rect(88, 290, 224, 13, C.navy, { rx: 6 }), rect(88, 314, 170, 13, C.navy, { rx: 6 }))];
  }),

  loop('morph', 4.5, C.navy, 0.16, () => {
    const shapes: ((a: number) => number)[] = [() => 104, a => { const w = TAU / 5, q = Math.abs((((a % w) + w) % w) - w / 2) / (w / 2); return (132 * 62 * Math.sin(w / 2)) / (62 * Math.sin((w / 2) * q) + 132 * Math.sin((w / 2) * (1 - q))); }, a => 92 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.8];
    const colors = [C.yellow, C.pink, C.orange], phase = k([0.1, 0], [0.28, 1], [0.43, 1], [0.61, 2], [0.77, 2], [0.95, 3]);
    const mixAt = (t: number) => { const p = phase(t), i = Math.floor(p) % 3; return [i, (i + 1) % 3, p % 1] as const; };
    return [path(t => { const [a, b, u] = mixAt(t); return 'M' + rep(100, i => { const q = (i / 100) * TAU - Math.PI / 2, th = q + Math.PI / 2, r = lerp(shapes[a](th), shapes[b](th), u); return `${(200 + Math.cos(q) * r).toFixed(1)} ${(200 + Math.sin(q) * r).toFixed(1)}`; }).join('L') + 'Z'; }, t => { const [a, b, u] = mixAt(t); return mix(colors[a], colors[b], u); }, { 'stroke-linejoin': 'round' }),
      g({ x: 200, y: 200 }, eyes(44, 8), line('M-14 28Q0 40 14 28', C.navy, 6))];
  }),

  loop('easing', 3, C.cream, 0.3, () => {
    const go = (e: 'lin' | 'io') => k([0.06, 74], [0.44, 326, e], [0.56, 326], [0.94, 74, e]);
    const lane = (y: number, f: Fn, c: string, e: 'lin' | 'io') => g({}, box(334, 82, C.navy, { x: 200, y, rx: 41 }), ...rep(9, i => circ(5, C.navy3, { x: k([0, 74], [1, 326, e])(i / 8), y })), circ(31, c, { x: f, y }));
    return [lane(130, go('lin'), C.pink, 'lin'), lane(270, go('io'), C.yellow, 'io')];
  }),

  loop('overshoot', 2.6, C.yellow, 0.27, () => {
    const x = k([0.08, 78], [0.24, 330, 'out'], [0.34, 250], [0.43, 284], [0.51, 270], [0.78, 270], [0.95, 78]);
    return [ground(286, C.orange), box(100, 100, 'none', { x: 270, y: 234, rx: 26, stroke: C.navy, 'stroke-width': 5, 'stroke-dasharray': '3 12', 'stroke-linecap': 'round' }),
      path('M270 300L282 322H258Z', C.navy), 
      g({ x, y: 284, kx: t => (x(Math.min(1, t + 0.01)) - x(Math.max(0, t - 0.01))) * -0.45 }, buddy(C.pink, { s: 1.08 }))];
  }),

  loop('spacing', 2.8, C.sky, 0.3, () => {
    // The same swing in the same number of frames. Drawings crowd together where it slows.
    const n = 9, ang = (i: number) => 36 * Math.cos((i / (n - 1)) * Math.PI), f = (t: number) => { const u = t * 2 * (n - 1); const i = Math.floor(u); return i < n ? i : 2 * (n - 1) - i; };
    const bob = (a: number, c: string, o = 1) => g({ x: 170, y: 70, r: a, o }, line('M0 0V210', c, 6), circ(o < 1 ? 22 : 30, c, { y: 224 }));
    return [rect(0, 0, 400, 44, C.navy), rect(120, 40, 100, 24, C.navy, { rx: 10 }), ...rep(n, i => bob(ang(i), C.navy3, 0.35)), g({ x: 170, y: 70, r: t => ang(clamp(f(t), 0, n - 1)) }, line('M0 0V210', C.navy, 7), circ(31, C.pink, { y: 224 })),
      line('M358 90V340', C.navy, 6), ...rep(n, i => line('M-16 0H16', C.navy, 6, { x: 358, y: 215 - (ang(i) / 36) * 125 })), circ(12, C.yellow, { x: 358, y: t => 215 - (ang(clamp(f(t), 0, n - 1)) / 36) * 125, stroke: C.navy, 'stroke-width': 5 })];
  }),

  loop('dissolve', 4.4, C.navy, 0.28, () => {
    const u = k([0.16, 0], [0.42, 1, 'lin'], [0.66, 1], [0.92, 0, 'lin']);
    return [day(), g({ o: u }, night())];
  }),

  loop('wipe', 3.6, C.navy, 0.28, () => {
    const a = k([0.12, -20], [0.4, 420, 'io']), b = k([0.62, -20], [0.9, 420, 'io']);
    return [day(), g({ clip: rect(-60, -40, t => Math.max(0, a(t) + 60), 480, '#fff') }, night()), g({ clip: rect(-60, -40, t => Math.max(0, b(t) + 60), 480, '#fff') }, day()), rect(-5, 0, 10, 400, C.white, { x: a, o: on(0.1, 0.42) }), rect(-5, 0, 10, 400, C.white, { x: b, o: on(0.6, 0.92) })];
  }),

  loop('glitch', 3, C.navy, 0.42, () => {
    const r = random(12), hot = (t: number) => (t > 0.34 && t < 0.5) || (t > 0.86 && t < 0.98), step = (t: number) => Math.floor(t * 50);
    const jit = rep(8, () => rep(51, () => (r() < 0.65 ? (r() - 0.5) * 190 : 0))), second = (t: number) => (t >= 0.42 && t < 0.92 ? 1 : 0);
    return rep(8, i => g({ clip: window_(-10, i * 50, 420, 51) },
      g({ x: t => (hot(t) ? jit[i][step(t)] : 0) }, g({ o: t => 1 - second(t) }, day()), g({ o: second }, night())),
      rect(0, i * 50 + 8 + (i % 3) * 9, 420, 13, i % 2 ? C.pink : C.teal, { x: t => (hot(t) ? jit[(i + 3) % 8][step(t)] * 1.6 : 0), o: t => (hot(t) && jit[(i + 5) % 8][step(t)] > 30 ? 1 : 0) }),
      rect(0, i * 50 + 30, 420, 5, C.yellow, { o: t => (hot(t) && jit[(i + 2) % 8][step(t)] < -45 ? 1 : 0) })));
  }),

  loop('jumpcut', 4, C.navy, 0.3, () => {
    // One locked shot with pieces of time missing: the room never changes, the person skips.
    const at = [0, 0.2, 0.36, 0.52, 0.66, 0.82, 1.01], poses: [number, object, number][] = [[200, { armL: -10, armR: 10 }, 0], [110, { armR: 150, elbowR: 10 }, 5], [262, { armL: -80, armR: 80 }, 0], [168, { armR: 120, elbowR: -100, armL: -120, elbowL: 100 }, 0], [290, { armL: -150 }, -5], [128, { armL: -30, elbowL: 80, armR: 30, elbowR: -80 }, 5]];
    return [rect(0, 0, 400, 320, C.yellow), rect(0, 280, 400, 40, C.orange), rect(286, 60, 72, 88, C.sky, { rx: 6, stroke: C.navy, 'stroke-width': 7 }), tree({ x: 44, y: 300, s: 1.15 }, C.teal),
      ...poses.map(([x, pose, turn], i) => g({ o: on(at[i], at[i + 1]) }, person({ x, y: 308, s: 1.45 }, { ...pose, turn }, { top: C.pink }))),
      ...poses.map((_, i) => rect(22 + at[i] * 356 + 3, 342, (Math.min(1, at[i + 1]) - at[i]) * 356 - 9, 34, i % 2 ? C.teal : C.sky, { rx: 7 })), rect(-2.5, 332, 5, 54, C.white, { x: t => 22 + t * 356 })];
  }),

  loop('smashcut', 4, C.navy, 0.62, () => {
    const loud = on(0.56, 1.01), q = (t: number) => Math.sin(t * 190) * 9, z = (d: number) => { const u = (t: number) => (t * 1.8 + d) % 1; return g({ x: t => 262 + u(t) * 62, y: t => 176 - u(t) * 96, s: t => 0.5 + u(t) * 0.8, o: t => Math.sin(u(t) * Math.PI) }, text('Z', 38, C.sky)); };
    return [rect(0, 300, 400, 100, C.navy2), circ(30, C.cream, { x: 330, y: 66 }), g({ sy: t => 1 + Math.sin(t * TAU * 1.8) * 0.02, y: 330 }, path('M40 0V-60Q60 -92 130 -84Q250 -70 360 -46V0Z', C.navy3)), box(118, 56, C.cream, { x: 104, y: 252, rx: 24 }),
      g({ x: 116, y: 222, r: -8 }, circ(44, C.skin), path('M-46 -4A46 46 0 0 1 46 -4Q0 -26 -46 -4Z', C.orange), line('M-22 6Q-15 12 -8 6M10 6Q17 12 24 6', C.navy, 4)), z(0), z(0.5),
      g({ o: loud }, rect(0, 0, 400, 400, C.yellow), g({ x: 200, y: 200, r: t => t * 40 }, ...rep(12, i => path('M0 0L-34 -340H34Z', C.orange, { r: i * 30 }))),
        g({ x: t => 200 + q(t), y: t => 262 + q(t + 0.3) }, bust({ s: 1.35 }, { top: C.teal, eyes: 1.5, over: path('M-28 -34Q0 -44 28 -34Q30 -4 0 -4T-28 -34Z', C.navy) })))];
  }),

  loop('kinetic', 4, C.pink, 0.2, () => {
    const w = (a: number, b: number) => on(a, b), bg = [C.pink, C.navy, C.yellow, C.teal];
    return [...[0, 0.25, 0.5, 0.75].map((a, i) => g({ o: w(a, a + 0.251) }, rect(0, 0, 400, 400, bg[i]))),
      g({ x: 200, y: 232, o: w(0, 0.25), s: k([0, 3], [0.05, 1, 'out'], [0.25, 1.12, 'lin']) }, text('BIG', 150, C.yellow)),
      g({ x: 200, y: 232, o: w(0.25, 0.5) }, ...rep(5, i => g({ y: (i - 2) * 92, x: k([0.25, i % 2 ? -400 : 400], [0.33, 0, 'out'], [0.5, i % 2 ? 24 : -24, 'lin']) }, text('SLIDE', 96, i === 2 ? C.yellow : C.navy3)))),
      g({ x: 200, y: 330, o: w(0.5, 0.75) }, g({ sy: k([0.5, 0.05], [0.58, 1.9, 'back'], [0.7, 1.9], [0.75, 0.1, 'in']) }, text('GROW', 116, C.navy))),
      g({ x: 200, y: 220, o: w(0.75, 1.01), r: k([0.75, -160], [0.86, 8, 'back'], [0.95, 0], [1, 40, 'in']), s: k([0.75, 0.1], [0.85, 1, 'out'], [0.95, 1], [1, 0.2, 'in']) }, text('SPIN', 124, C.cream, { y: 20 }))];
  }),

  loop('drawon', 4, C.cream, 0.42, () => {
    const petals = trace([...curve(150, u => { const a = u * TAU - Math.PI / 2, r = 62 + 50 * Math.abs(Math.cos(a * 2.5)); return [200 + Math.cos(a) * r, 152 + Math.sin(a) * r]; }), ...curve(34, u => [200 + Math.cos(u * TAU - Math.PI / 2) * 28, 152 + Math.sin(u * TAU - Math.PI / 2) * 28] as [number, number]), ...curve(30, u => [200 + Math.sin(u * 5) * 10, 180 + u * 170] as [number, number]), ...curve(20, u => [(1 - u) ** 2 * 190 + 2 * u * (1 - u) * 214 + u * u * 300, (1 - u) ** 2 * 350 + 2 * u * (1 - u) * 262 + u * u * 270] as [number, number]), ...curve(20, u => [(1 - u) ** 2 * 300 + 2 * u * (1 - u) * 288 + u * u * 190, (1 - u) ** 2 * 270 + 2 * u * (1 - u) * 352 + u * u * 350] as [number, number])]);
    const u = k([0.06, 0], [0.7, 1, 'sine'], [0.9, 1], [0.901, 0, 'hold']), tip = (i: 0 | 1): Fn => t => petals.at(u(t))[i];
    return [g({ o: k([0.88, 1], [0.96, 0], [0.97, 0], [1, 1]) }, drawn(petals, u, C.pink, 12)),
      g({ x: tip(0), y: tip(1), o: k([0.02, 0], [0.06, 1], [0.72, 1], [0.78, 0]), r: 32 }, path('M0 0L-13 -30H13Z', C.skin), path('M0 0L-5 -12H5Z', C.navy), rect(-13, -120, 26, 90, C.yellow), rect(-13, -138, 26, 22, C.navy, { rx: 5 }))];
  }),

  loop('twos', 2, C.yellow, 0.3, () => {
    const lane = (y: number, fps: number, c: string, label: string) => { const hold = (t: number) => Math.floor(t * 2 * fps + 1e-6) / (2 * fps), hop = (t: number) => Math.abs(Math.sin(hold(t) * Math.PI * 4)), x = (t: number) => 110 + (1 - Math.cos(hold(t) * TAU)) * 96;
      return g({ y }, rect(0, 0, 400, 14, C.navy), text(label, 60, C.navy, { x: 44, y: -40 }), g({ x, y: t => -hop(t) * 74, sy: t => 0.86 + hop(t) * 0.2 }, buddy(c, { s: 0.78 })), ...rep(12, i => box(16, 16, t => (Math.floor(hold(t) * 48) % 24 >= i * 2 && Math.floor(hold(t) * 48) % 24 < i * 2 + (fps === 24 ? 1 : 2) ? C.white : C.navy3), { x: 90 + i * 24, y: 32, rx: 4 }))); };
    return [lane(150, 24, C.pink, '1'), lane(340, 12, C.teal, '2')];
  }),

  loop('impactframe', 2.4, C.sky, 0.33, () => {
    const ax = k([0, 90], [0.16, 70], [0.3, 178, 'in'], [0.4, 178], [0.8, 90]), tx = k([0.4, 300], [0.55, 480, 'out'], [0.75, 480], [0.94, 300]), hit = on(0.3, 0.42), inv = (t: number) => Math.floor((t - 0.3) / 0.04) % 2;
    const duo = (a: string, b: string, face: boolean) => g({}, g({ x: ax, y: 300 }, block(100, 118, a, { rx: 34 }), g({ x: k([0, 40], [0.16, 10], [0.3, 78, 'in'], [0.42, 78], [0.6, 40]), y: -56 }, line('M-40 0H0', a, 24), circ(27, a)), face ? eyes(30, 6, C.navy, { x: 12, y: -76 }) : null), g({ x: tx, y: 300, r: k([0.4, 0], [0.55, 50, 'out'], [0.8, 50], [0.94, 0]) }, block(100, 118, b, { rx: 34 }), face ? eyes(30, 6, C.navy, { x: -12, y: -76 }) : null));
    const rays = (c: string) => g({ x: 262, y: 240 }, ...rep(16, i => path(`M0 0L-${12 + (i % 3) * 8} -${420}H${10 + (i % 4) * 7}Z`, c, { r: i * 22.5 + (i % 3) * 4 })));
    return [ground(300, C.teal), duo(C.pink, C.yellow, true),
      g({ o: t => (hit(t) && !inv(t) ? 1 : 0) }, rect(0, 0, 400, 400, '#000000'), rays('#FFFFFF'), duo('#000000', '#000000', false), star(9, 72, 26, '#FFFFFF', { x: 258, y: 240 })),
      g({ o: t => (hit(t) && inv(t) ? 1 : 0) }, rect(0, 0, 400, 400, '#FFFFFF'), rays('#000000'), duo('#FFFFFF', '#FFFFFF', false), star(9, 72, 26, '#000000', { x: 258, y: 240 }))];
  }),

  loop('speedlines', 1.2, C.cream, 0.3, () => {
    const r = random(4);
    return [...rep(34, i => { const y = 14 + i * 11.4, w = 3 + r() * 7, len = 80 + r() * 200, p = r(), n = 1 + Math.floor(r() * 2); return Math.abs(y - 214) < 74 && r() < 0.5 ? null : path(`M0 0L${len.toFixed(0)} ${(-w / 2).toFixed(1)}V${(w / 2).toFixed(1)}Z`, i % 5 ? C.navy : C.pink, { x: t => 420 - ((t * n + p) % 1) * (440 + len), y }); }),
      g({ x: 200, y: t => 300 - Math.abs(Math.sin(t * TAU * 2)) * 12, s: 1.45 }, person({}, { ...run(2), lean: 20, turn: 7 }, { top: C.pink }))];
  }),

  loop('shake', 2.4, C.navy, 0.3, () => {
    const a = 0.26, x = shake(a, 0.3, 26, 3), y = shake(a, 0.3, 32, 8), r = shake(a, 0.3, 4, 5);
    return [g({ x: t => 200 + x(t), y: t => 200 + y(t), r }, rect(-180, -180, 360, 360, C.sky, { rx: 18 }), g({ clip: window_(-180, -180, 360, 360, 18) }, tower(80, 150, C.navy3, C.yellow, { x: -130, y: 90 }), tree({ x: 130, y: 100, s: 1.2 }), rect(-180, 88, 360, 100, C.orange),
      g({ y: k([0.1, -330], [a, 92, 'in'], [0.86, 92], [0.96, -330, 'in']) }, box(150, 110, C.navy, { y: -55, rx: 14 }), box(54, 30, 'none', { y: -122, rx: 12, stroke: C.navy, 'stroke-width': 14 }), text('1000', 46, C.yellow, { y: -40 })),
      ...rep(6, i => circ(20, C.cream, { x: k([a, (i < 3 ? -1 : 1) * 60], [a + 0.24, (i < 3 ? -1 : 1) * (90 + (i % 3) * 34), 'out']), y: 88 - (i % 3) * 5, s: k([a, 0], [a + 0.04, 1.2], [a + 0.26, 0]) }))))];
  }),

  loop('idle', 4, C.navy, 0.1, () => {
    const br = (t: number) => Math.sin(t * TAU * 2), blink = (t: number) => ([0.22, 0.7, 0.74].some(b => Math.abs(t - b) < 0.012) ? 0.1 : 1);
    return [ground(320, C.navy2), rect(70, 306, 260, 22, C.teal, { rx: 8 }), oval(t => 66 - br(t) * 2, 8, C.navy, { x: 200, y: 312, o: 0.4 }),
      g({ x: 200, y: 310, s: 2.3 }, g({ sy: t => 1 + br(t) * 0.022, sx: t => 1 - br(t) * 0.012 }, block(84, 92, C.yellow, { rx: 30 }), g({ x: t => 7 + k([0.36, 0], [0.42, 9], [0.56, 9], [0.62, 0])(t), y: -56 }, eyes(30, 5.5, C.navy, {}, blink), line('M-9 17Q0 25 9 17', C.navy, 4)),
        g({ y: -90, r: t => Math.sin((t * 2 - 0.12) * TAU) * 9 }, line('M0 0Q-2 -14 6 -22', C.teal, 5), path('M5 -20Q14 -36 30 -28Q22 -12 5 -20Z', C.teal))),
        ...[-1, 1].map(s => circ(9, C.orange, { x: t => s * (45 + br(t) * 0.7), y: t => -26 - br(t) * 2.4 })))];
  }),

  loop('smear', 1.8, C.teal, 0.262, () => {
    // Two in-between drawings per dash: the body as one long streak with extra eyes.
    const L = 88, R = 312, body = (o: Fn, x: number, sx: Fn) => g({ o, x, y: 300, sx }, buddy(C.yellow, { s: 1.15 }));
    const streak = (o: Fn, a: number, b: number, dir: number) => g({ o, y: 246 }, path(`M${a} ${-26 * dir - 10}Q${(a + b) / 2} -66 ${b} -52A52 52 0 0 1 ${b} 52Q${(a + b) / 2} 40 ${a} ${26 - 6 * dir}Q${a - 34} 4 ${a} ${-26 * dir - 10}Z`, C.yellow), ...rep(5, i => eyes(24, 5.5 + i * 0.5, C.navy, { x: lerp(a + 14, b + 6, i / 4), y: -18 + (i % 2) * 6 })), line(`M${a + 60} 22Q${(a + b) / 2} 40 ${b} 16`, C.navy, 5));
    return [ground(300, C.navy), body(on(0, 0.24), L, k([0.1, 1], [0.22, 0.78])), streak(on(0.24, 0.275), 96, 250, 1), streak(on(0.275, 0.31), 190, 312, 1), body(on(0.31, 0.74), R, k([0.31, 1.3], [0.4, 0.9], [0.47, 1], [0.6, 1], [0.72, 0.78])), g({ x: 400, sx: -1 }, streak(on(0.74, 0.775), 96, 250, 1), streak(on(0.775, 0.81), 190, 312, 1)), body(on(0.81, 1.01), L, k([0.81, 1.3], [0.9, 0.9], [0.97, 1]))];
  }),

  loop('debris', 2.4, C.cream, 0.36, () => {
    const r = random(31), a = 0.24;
    return [rect(0, 296, 400, 110, C.orange), path('M148 296L172 330L190 304L206 346L222 306L244 326L256 296Z', C.navy, { o: on(a, 0.9) }),
      g({ x: 200, y: k([0.06, -120], [a, 306, 'in'], [0.82, 306], [0.94, -120, 'in']) }, path('M-22 -150H22V-60L34 -60L0 0L-34 -60H-22Z', C.navy), rect(-40, -164, 80, 18, C.pink, { rx: 9 })),
      ...rep(20, i => { const vx = (r() - 0.5) * 460, vy = 260 + r() * 330, s = 8 + r() * 17, w = (r() - 0.5) * 1400, d = (t: number) => Math.max(0, t - a) * 2.4; return g({ x: t => 200 + vx * d(t), y: t => 298 - vy * d(t) + 660 * d(t) ** 2, r: t => w * d(t), o: k([a - 0.001, 0], [a, 1, 'hold'], [0.72, 1], [0.74, 0]) }, poly([[-s, -s * 0.6], [s * 0.3, -s], [s, 0], [s * 0.2, s * 0.9], [-s * 0.8, s * 0.5]], [C.orange, C.pink, C.navy][i % 3])); }),
      ...rep(8, i => circ(24, C.cream2, { x: k([a, 200], [a + 0.3, 200 + (i - 3.5) * 52, 'out']), y: 292, s: k([a, 0], [a + 0.06, 1], [a + 0.36, 0]) }))];
  }),

  loop('knockback', 2.6, C.yellow, 0.4, () => {
    const a = 0.22, x = k([0, 176], [a, 176], [0.62, 330, 'out'], [0.8, 330], [0.96, 176]), ram = k([0, 40], [0.12, 22], [a, 84, 'in'], [0.34, 58], [0.9, 40]);
    const sk = (t: number) => clamp((x(t) - 176) / 154) * (t < 0.8 ? 1 : 0);
    return [ground(300, C.navy), line(t => `M${176 - 30} 308H${(146 + sk(t) * 150).toFixed(1)}M${176 + 6} 316H${(182 + sk(t) * 150).toFixed(1)}`, C.orange, 7, { o: k([a, 0], [a + 0.01, 1], [0.76, 1], [0.8, 0]) }),
      ...rep(4, i => circ(15, C.cream, { x: t => x(Math.max(a, t - 0.03 - i * 0.035)) - 40, y: 292 - i * 6, s: k([a, 0], [a + 0.08, 1], [0.6, 0]) })),
      g({ x: ram, y: 300 }, buddy(C.teal, { s: 1.1 })), star(8, 52, 24, C.white, { x: 134, y: 236, o: on(a, a + 0.045) }),
      g({ x, y: 300, kx: k([a, 0], [a + 0.03, 24, 'out'], [0.6, 0], [1, 0]) }, buddy(C.pink, { s: 1.1 }, { look: -8, mouth: 'M-7 20Q0 13 7 20' })), line('M196 180H300M282 166L300 180L282 194', C.navy, 8, { o: k([a, 0], [a + 0.03, 1], [0.5, 1], [0.62, 0]) })];
  }),

  loop('dmgnum', 3, C.navy, 0.72, () => {
    const hits: [number, string, number, string, number][] = [[0.1, '12', 56, C.cream, -52], [0.34, '17', 56, C.cream, 46], [0.6, '99', 104, C.yellow, 0]], push = (t: number) => hits.reduce((s, h) => s + (t > h[0] ? 14 * Math.max(0, 1 - (t - h[0]) / 0.07) : 0), 0);
    return [ground(330, C.navy2), g({ x: t => 200 + push(t), y: 330, sy: t => 1 - push(t) * 0.007 }, block(150, 130, C.teal, { rx: 60 }), g({ y: -70 }, eyes(48, 9, C.navy), line('M-14 28Q0 18 14 28', C.navy, 6))),
      ...hits.map(([a, s, size, c, dx]) => g({ x: k([a, 200], [a + 0.3, 200 + dx * 1.5, 'out']), y: k([a, 200], [a + 0.09, 132, 'out'], [a + 0.15, 146], [a + 0.34, 84, 'lin']), s: k([a - 0.001, 0], [a + 0.05, 1.35, 'out'], [a + 0.1, 1], [a + 0.34, 0.9]), o: k([a, 1], [a + 0.24, 1], [a + 0.35, 0]) }, size > 80 ? star(12, 104, 74, C.pink, { y: -34 }) : null, text(s, size, c, { stroke: C.navy, 'stroke-width': 0 })))];
  }),

  loop('hero', 4, C.yellow, 0.4, () => {
    // Seen from the ground: boots loom, the head is far away, and walls lean in overhead.
    const up = k([0, 0], [0.5, 1, 'sine'], [1, 0, 'sine']), cape = (p: number) => (t: number) => Math.sin((t * 3 + p) * TAU) * 14;
    return [g({ x: 200, y: 150, r: t => t * 30 }, ...rep(12, i => path('M0 0L-30 -400H30Z', C.orange, { r: i * 30, o: 0.6 }))), poly([[-60, 420], [-60, -60], [96, -60], [54, 420]], C.navy3), poly([[460, 420], [460, -60], [304, -60], [346, 420]], C.navy3), ...rep(5, i => g({}, rect(8, 30 + i * 74, 34, 44, C.yellow), rect(358, 30 + i * 74, 34, 44, C.yellow))),
      g({ x: 200, y: 400, s: t => 0.97 + up(t) * 0.06 }, path(t => `M-34 -262Q${(-92 + cape(0)(t)).toFixed(1)} -170 ${(-134 + cape(0.2)(t)).toFixed(1)} -44L${(136 + cape(0.4)(t)).toFixed(1)} -56Q${(92 + cape(0.1)(t)).toFixed(1)} -170 34 -262Z`, C.pink),
        poly([[-40, -140], [-4, -140], [-14, 10], [-110, 10]], C.navy2), poly([[40, -140], [4, -140], [14, 10], [110, 10]], C.navy2), path('M-128 20V-14Q-120 -40 -70 -40H-12V20Z', C.pink2), path('M128 20V-14Q120 -40 70 -40H12V20Z', C.pink2),
        poly([[-46, -270], [46, -270], [44, -132], [-44, -132]], C.teal), line('M-46 -258L-80 -204L-44 -156M46 -258L80 -204L44 -156', C.skin, 21), star(5, 21, 9, C.yellow, { y: -218 }), circ(26, C.skin, { y: -292 }), path('M-28 -296A28 28 0 0 1 28 -296Q0 -312 -28 -296Z', C.navy), eyes(18, 3, C.navy, { y: -290 }), line('M-7 -278H7', C.navy, 3))];
  }),

  loop('establishing', 5, C.sky, 0.3, () => {
    const close = on(0.68, 1.01), drift = (t: number) => -t * 40;
    return [circ(30, C.yellow, { x: 300, y: 70 }), g({ x: drift }, path('M-20 270L70 120L140 210L230 84L350 240L450 160V400H-20Z', C.navy3), path('M-20 300Q100 240 220 286T460 270V400H-20Z', C.teal), path('M150 400Q210 340 190 318T238 288', 'none', { stroke: C.cream2, 'stroke-width': 13 }), ...rep(12, i => tree({ x: 10 + i * 40, y: 312 + (i % 3) * 18, s: 0.34 }, C.navy2)),
      g({ x: 240, y: 292 }, house({ s: 0.36 }), circ(8, C.cream, { x: 9, y: t => -46 - ((t * 3) % 1) * 28, o: t => 1 - ((t * 3) % 1) })), person({ x: 214, y: 306, s: 0.17 }, {}, { top: C.pink })),
      // Only then do we go in.
      g({ o: close }, rect(0, 0, 400, 400, C.sky), house({ x: 300, y: 372, s: 2.8 }), rect(0, 350, 400, 60, C.teal), person({ x: 130, y: 392, s: 2 }, { armR: t => 145 + Math.sin(t * 60) * 14 }, { top: C.pink })), rect(0, 0, 400, 26, C.navy), rect(0, 374, 400, 26, C.navy)];
  }),

  loop('ecu', 4, C.skin, 0.1, () => {
    const lid = (t: number) => ([0.3, 0.82].some(b => Math.abs(t - b) < 0.05) ? 1 - Math.abs(t - (t < 0.5 ? 0.3 : 0.82)) / 0.05 : 0), look = k([0.42, 0], [0.45, 44, 'out'], [0.62, 44], [0.65, -34, 'out'], [0.76, -34], [0.79, 0, 'out']), pup = k([0.42, 1], [0.48, 0.72], [0.76, 0.72], [0.86, 1]);
    const eye = 'M24 214Q200 60 376 214Q200 338 24 214Z';
    return [path('M0 330Q200 400 400 330V400H0Z', C.skin2), g({ clip: path(eye, '#fff') }, rect(0, 0, 400, 400, C.white), g({ x: t => 200 + look(t), y: 202 }, circ(82, C.teal), ...rep(18, i => line('M0 -46V-74', C.navy2, 4, { r: i * 20 })), circ(42, C.navy, { s: pup }), circ(15, C.white, { x: 26, y: -30 })), rect(0, 0, 400, 300, C.skin2, { y: t => -240 + lid(t) * 262 })),
      line('M24 214Q200 60 376 214', C.navy, 15), line('M24 214Q200 338 376 214', C.skin2, 6), ...rep(6, i => line('M0 0L0 -34', C.navy, 9, { x: 78 + i * 49, y: [166, 143, 137, 137, 143, 166][i], r: -36 + i * 14.4 })), g({ y: t => lid(t) * 10 + (look(t) ? -8 : 0) }, line('M40 74Q190 -6 368 62', C.navy, 34))];
  }),

  loop('birdseye', 4, C.teal, 0.3, () => {
    const car = (c: string, p: Props) => g(p, box(66, 36, c, { rx: 11 }), box(26, 30, C.navy, { x: -2, rx: 6 }), box(18, 26, c, { x: -4, rx: 4 }), circ(4, C.cream, { x: 30, y: -11 }), circ(4, C.cream, { x: 30, y: 11 })), top = (x: number, y: number) => g({ x, y }, circ(34, C.navy2), circ(23, C.navy3, { x: -5, y: -6 }));
    const walker = (p: Props, c: string) => g(p, oval(9, 16, c), circ(8, C.navy));
    return [rect(140, 0, 120, 400, C.navy), rect(0, 140, 400, 120, C.navy), ...rep(5, i => g({}, rect(196, -10 + i * 32 + (i > 1 ? 130 : 0), 8, 18, C.yellow), rect(-10 + i * 32 + (i > 1 ? 130 : 0), 196, 18, 8, C.yellow))), ...rep(6, i => g({}, rect(148 + i * 18, 112, 10, 22, C.cream), rect(148 + i * 18, 266, 10, 22, C.cream))),
      top(56, 60), top(98, 108), top(344, 76), top(50, 330), g({ x: 336, y: 336 }, box(92, 92, C.pink, { rx: 4 }), path('M-46 -46L0 0L-46 46Z', C.pink2), path('M46 -46L0 0L46 46Z', C.pink2), box(16, 16, C.navy, { x: 20, y: -20 })),
      car(C.yellow, { x: k([0, -60], [0.5, 460, 'lin']), y: 228 }), car(C.pink, { x: 170, y: k([0.45, -60], [0.95, 460, 'lin']), r: 90 }), car(C.cream, { x: k([0.02, 460], [0.46, -60, 'lin']), y: 170, r: 180 }), walker({ x: k([0.4, 120], [0.95, 284, 'lin']), y: 122 }, C.teal), walker({ x: k([0, 290], [0.44, 110, 'lin']), y: 276 }, C.orange), oval(20, 8, C.white, { x: t => t * 480 - 40, y: t => 380 - t * 340, r: -35 })];
  }),

  loop('tracking', 3, C.cream, 0.3, () => {
    const scene = (y: number, ...kids: Kid[]) => g({ clip: window_(24, 24, 352, 230, 14) }, g({ y }, ...kids)), slide = (period: number, n: number) => (t: number) => -period * n * t;
    return [scene(0, rect(24, 24, 352, 230, C.sky), g({ x: slide(200, 2) }, ...rep(9, i => tower(110, 110 + (i % 2) * 46, C.navy3, C.yellow, { x: i * 100 + 30, y: 206 }))), rect(24, 204, 352, 60, C.teal), g({ x: slide(160, 5) }, ...rep(9, i => tree({ x: i * 160, y: 222, s: 1.1 }, C.navy2))), person({ x: 200, y: t => 244 - Math.abs(Math.sin(t * TAU * 3)) * 7, s: 1.1 }, { ...run(3), lean: 12, turn: 7 }, { top: C.pink })), rect(24, 24, 352, 230, 'none', { rx: 14, stroke: C.navy, 'stroke-width': 7 }),
      // From above: camera and runner keep the same pace.
      line('M0 372H400M0 388H400', C.navy, 5), g({ x: slide(40, 6) }, ...rep(18, i => rect(i * 40, 366, 7, 28, C.navy3)), ...rep(18, i => rect(i * 40, 284, 22, 5, C.cream2))), path('M200 356L150 290H250Z', C.yellow, { o: 0.8 }), oval(11, 18, C.pink, { x: 200, y: 290 }), circ(10, C.navy, { x: 200, y: 290 }), box(54, 32, C.pink, { x: 200, y: 366, rx: 8 }), box(24, 14, C.navy, { x: 200, y: 346, rx: 3 })];
  }),

  loop('handheld', 5, C.navy, 0.3, () => {
    const w = (a: number, b: number, c: number, s: number): Fn => t => s * (Math.sin((t * a + 0.1) * TAU) + 0.6 * Math.sin((t * b + 0.37) * TAU) + 0.35 * Math.sin((t * c + 0.7) * TAU));
    return [g({ clip: window_(20, 40, 360, 320, 14) }, g({ x: t => 200 + w(2, 5, 11, 9)(t), y: t => 200 + w(3, 7, 13, 8)(t), r: w(1, 4, 9, 1.5), s: 1.16 }, rect(-240, -220, 480, 440, C.yellow), tower(90, 210, C.orange, C.cream, { x: -140, y: 100 }), house({ x: 130, y: 104, s: 1.4 }, C.cream, C.teal), rect(-240, 98, 480, 140, C.navy3), person({ x: 0, y: 176, s: 1.75 }, { armL: -14, armR: t => 30 + Math.sin(t * 30) * 12, elbowR: 60 }, { top: C.pink }))),
      line('M44 90V64H70M330 64H356V90M356 310V336H330M70 336H44V310', C.white, 5), circ(8, C.pink, { x: 330, y: 88, o: t => ((t * 5) % 1 < 0.6 ? 1 : 0) }), line('M186 200H214M200 186V214', C.white, 3)];
  }),

  loop('crashzoom', 2.6, C.teal, 0.4, () => {
    const z = k([0.3, 0], [0.37, 1, 'in'], [0.39, 1.06], [0.44, 1], [0.86, 1.06, 'lin'], [0.95, 0]), s = (t: number) => lerp(0.44, 2.7, z(t));
    return [g({ x: 200, y: 200, s }, g({ y: 66 }, rect(-500, 60, 1000, 400, C.navy2, { o: 1 }), tower(80, 150, C.navy3, C.yellow, { x: -190, y: 62 }), tower(90, 190, C.navy3, C.yellow, { x: 200, y: 62 }), bust({ s: 1 }, { top: C.yellow, eyes: k([0.33, 1], [0.38, 1.5], [0.86, 1.5], [0.94, 1]) }))),
      ...rep(20, i => g({ x: 200, y: 200, r: i * 18 + 5, o: k([0.3, 0], [0.32, 1], [0.42, 1], [0.48, 0]) }, path('M150 -4L330 -13V13Z', C.white)))];
  }),

  loop('wide', 4.6, C.sky, 0.55, () => {
    // Going wide: more fits in, straight lines race away, and whatever is close turns huge.
    const u = k([0.12, 0], [0.38, 1], [0.72, 1], [0.94, 0]), b = (z: number) => (t: number) => 1 / (lerp(1, 0.25, u(t)) + z * lerp(0.35, 0.62, u(t)));
    return [ground(210, C.teal), path(t => { const w = lerp(150, 420, u(t)); return `M${200 - w} 420L192 210H208L${200 + w} 420Z`; }, C.navy), ...[4.6, 3, 1.9, 1.1, 0.55].map((z, i) => g({ x: 200, y: t => 210 + 62 * b(z)(t), s: b(z) }, ...[-1, 1].map(s => tower(110, 200, i % 2 ? C.pink : C.navy3, C.yellow, { x: s * 190 })))),
      person({ x: 200, y: t => lerp(364, 296, u(t)), s: t => lerp(1.7, 0.72, u(t)) }, { armR: 20 }, { top: C.yellow, legs: C.cream }),
      g({ x: t => lerp(470, 296, u(t)), y: t => lerp(470, 396, u(t)), s: t => lerp(1, 1.9, u(t)), r: -24 }, line('M0 60V0', C.skin, 52), box(74, 66, C.skin, { y: -28, rx: 26 }), ...[-27, -9, 9, 27].map((x, i) => line(`M${x} -44V-${84 - Math.abs(i - 1.5) * 9}`, C.skin, 16)), line('M-34 -16L-58 -40', C.skin, 16)),
      box(112, 48, C.navy, { x: 72, y: 40, rx: 12 }), g({ o: t => (u(t) < 0.5 ? 1 : 0) }, text('50mm', 28, C.cream, { x: 72, y: 50 })), g({ o: t => (u(t) < 0.5 ? 0 : 1) }, text('18mm', 28, C.yellow, { x: 72, y: 50 }))];
  }),

  loop('tele', 4.6, C.orange, 0.55, () => {
    const u = k([0.12, 0], [0.4, 1], [0.72, 1], [0.94, 0]), size = (near: number, far: number) => (t: number) => lerp(near, far, u(t));
    const car = (c: string, y: Fn, s: Fn, x: number) => g({ x: t => 200 + x * s(t), y, s }, box(150, 62, c, { y: -40, rx: 18 }), path('M-54 -62L-40 -104H40L54 -62Z', c), path('M-44 -66L-34 -96H34L44 -66Z', C.navy), circ(12, C.cream, { x: -54, y: -42 }), circ(12, C.cream, { x: 54, y: -42 }), rect(-66, -14, 26, 16, C.navy, { rx: 5 }), rect(40, -14, 26, 16, C.navy, { rx: 5 }));
    return [circ(size(26, 128), C.yellow, { x: 236, y: 122 }), g({ x: 200, y: 214, s: size(0.42, 1.2) }, path('M-420 0L-250 -120L-130 -40L20 -150L170 -30L290 -110L420 0Z', C.pink2)), ground(212, C.navy2),
      car(C.sky, size(228, 270), size(0.13, 0.94), 90), car(C.teal, size(242, 300), size(0.24, 0.98), -80), car(C.cream, size(270, 334), size(0.44, 1.03), 70), car(C.pink, () => 382, () => 1.1, -40),
      box(120, 48, C.navy, { x: 76, y: 40, rx: 12 }), g({ o: t => (u(t) < 0.5 ? 1 : 0) }, text('35mm', 28, C.cream, { x: 76, y: 50 })), g({ o: t => (u(t) < 0.5 ? 0 : 1) }, text('300mm', 28, C.yellow, { x: 76, y: 50 }))];
  }),

  loop('dof', 4.4, C.navy, 0.5, () => {
    const u = k([0.14, 0], [0.4, 1], [0.7, 1], [0.94, 0]), r = random(17), cols = [C.yellow, C.pink, C.teal, C.orange, C.cream];
    return [...rep(4, i => tower(96, 170 + (i % 2) * 60, C.navy2, C.navy3, { x: 40 + i * 106, y: 330, o: t => 1 - u(t) * 0.75 })), ...rep(26, i => { const x = r() * 400, y = 30 + r() * 270, m = 0.7 + r() * 0.6; return circ(t => lerp(4, 30 * m, u(t)), cols[i % 5], { x: +x.toFixed(1), y: +y.toFixed(1), o: t => lerp(1, 0.42, u(t)) }); }),
      bust({ x: 190, y: 264, s: 1.15 }, { top: C.pink, hair: C.orange }),
      // The iris opening is what does it.
      g({ x: 342, y: 342 }, circ(42, C.cream), circ(36, C.navy2), g({ r: t => u(t) * 50 }, poly(rep(6, i => [Math.cos((i / 6) * TAU) * 30, Math.sin((i / 6) * TAU) * 30] as [number, number]), C.yellow, { s: t => lerp(0.24, 1.04, u(t)) })))];
  }),

  loop('tiltshift', 5, C.teal, 0.5, () => {
    const u = k([0.12, 0], [0.32, 1], [0.8, 1], [0.96, 0]), row = (y: number, s: number, seed: number) => rep(6, i => { const q = (i * 3 + seed) % 5, x = 20 + i * 76; return q < 2 ? house({ x, y, s: s * 0.56 }, C.cream, q ? C.pink : C.orange) : q === 2 ? tower(34, 74, C.yellow, C.navy, { x, y, s }) : tree({ x, y, s: s * 0.62 }, C.navy2); });
    const blurred = (m: number, ...kids: Kid[]) => g({ blur: t => u(t) * m }, ...kids), car = (c: string, d: number, y: number) => g({ x: t => ((t * 2 + d) % 1) * 480 - 40, y }, box(34, 17, c, { y: -9, rx: 6 }), box(18, 12, c, { y: -20, rx: 4 }), circ(5, C.navy, { x: -9 }), circ(5, C.navy, { x: 9 }));
    return [blurred(9, rect(-60, -60, 520, 160, C.teal), ...row(62, 0.8, 1), ...row(118, 0.9, 3)), blurred(3, ...row(160, 1, 0)),
      rect(0, 176, 400, 46, C.navy), rect(0, 197, 400, 4, C.yellow), car(C.pink, 0, 194), car(C.yellow, 0.4, 194), car(C.cream, 0.7, 216), ...row(262, 1.12, 2), blurred(4, ...row(316, 1.25, 4)), blurred(11, ...row(384, 1.4, 1), rect(-60, 392, 520, 60, C.teal)),
      ...[150, 276].map(y => dashed(`M0 ${y}H400`, C.white, 4, '12 12', { o: k([0.1, 0], [0.16, 1], [0.42, 1], [0.5, 0]) }))];
  }),

  loop('macro', 5, C.teal, 0.6, () => {
    const s = k([0.12, 0.42], [0.46, 2.3], [0.8, 2.45, 'lin'], [0.96, 0.42]), leg = (x: number, y: number, a: number) => line('M0 0L15 -7L24 3', C.navy, 5, { x, y, r: a });
    return [g({ x: 200, y: 200, s, blur: t => clamp((s(t) - 1) * 3.4, 0, 5) }, path('M-400 60Q-160 -160 260 -110Q420 -60 520 60Q260 240 -60 210Q-280 190 -400 60Z', '#1FA594'), ...rep(9, i => line(`M${-300 + i * 86} 50L${-250 + i * 86} -${60 + (i % 3) * 14}M${-300 + i * 86} 50L${-240 + i * 86} 150`, C.teal, 5)), line('M-400 60Q0 20 520 60', C.sky, 9)),
      g({ x: 200, y: 200, s }, g({ x: t => -30 + Math.sin(t * TAU * 2) * 2 }, leg(-30, 26, 100), leg(0, 30, 90), leg(26, 24, 70), leg(-30, -22, -150), leg(0, -26, -110), leg(26, -22, -60), circ(18, C.navy, { x: 40 }), circ(5, C.white, { x: 46, y: -8 }), circ(5, C.white, { x: 46, y: 8 }), line('M52 -8Q64 -20 66 -30M52 8Q64 20 66 28', C.navy, 3), oval(40, 32, C.pink), line('M-40 0H38', C.navy, 4), ...[[-18, -15], [8, -17], [-18, 15], [8, 17], [-4, -6], [24, 9]].map(([x, y]) => circ(6, C.navy, { x, y }))),
        g({ x: 62, y: 34, sx: t => 1 + Math.sin(t * TAU * 3) * 0.03 }, circ(17, C.sky, { o: 0.85 }), path('M-11 6A13 13 0 0 0 11 6', 'none', { stroke: C.white, 'stroke-width': 3, 'stroke-linecap': 'round' }), circ(4.5, C.white, { x: -6, y: -7 })))];
  }),

  loop('negative', 6, C.yellow, 0.5, () => [
    // Almost everything here is nothing, which is the point.
    g({ x: k([0, 268], [0.5, 318, 'lin'], [0.5001, 318], [1, 268, 'lin']), y: 344 }, path('M0 0L-74 24L-66 28L8 2Z', C.orange), g({ sx: t => (t < 0.5 ? 1 : -1) }, person({ s: 0.36 }, stride(8, 24, 34), { top: C.pink })), g({ x: t => 12 + Math.sin(t * TAU * 2) * 3, y: -96 }, line('M0 0L-4 58', C.navy, 1.6), oval(13, 16, C.pink)))]),

  loop('framewithin', 4.6, C.navy, 0.5, () => {
    const arch = 'M118 372V190A82 82 0 0 1 282 190V372Z', p = k([0.3, 0], [0.42, 1], [0.7, 1], [0.8, 0]);
    return [...rep(5, i => rect(0, 20 + i * 84, 400, 3, C.navy2)), g({ clip: path(arch, '#fff') }, rect(0, 0, 400, 400, C.sky), circ(28, C.yellow, { x: 244, y: 156 }), path('M100 300Q180 240 300 290V400H100Z', C.teal), person({ x: k([0, 90], [0.3, 200, 'out'], [0.76, 200], [1, 310, 'in']), y: 356, s: 1.05 }, { legL: t => stepping(t, 0), legR: t => stepping(t, 0.5) }, { top: C.pink })),
      path(arch, 'none', { stroke: C.navy3, 'stroke-width': 20 }), path(arch, 'none', { stroke: C.yellow, 'stroke-width': 8, o: p }), rect(0, 372, 400, 30, C.navy2), line('M60 372V250M44 250H76', C.navy3, 9), path('M46 250Q60 206 74 250Z', C.orange), line('M340 372V250M324 250H356', C.navy3, 9), path('M326 250Q340 206 354 250Z', C.orange)];
  }),

  loop('silhouette', 4.6, C.yellow, 0.5, () => {
    const u = k([0.14, 0], [0.38, 1], [0.76, 1], [0.95, 0]), d = (c: string) => (t: number) => mix(c, C.navy, u(t));
    return [rect(0, 0, 400, 400, t => mix(C.sky, C.orange, u(t))), circ(t => lerp(60, 126, u(t)), C.yellow, { x: 200, y: 190 }), path('M-10 420V330Q90 296 200 320T410 312V420Z', d(C.teal)),
      g({ x: 76, y: 330 }, block(16, 90, d(C.navy3)), circ(48, d(C.teal), { y: -116 }), circ(32, d(C.teal), { x: -32, y: -88 }), circ(32, d(C.teal), { x: 32, y: -88 })),
      person({ x: 214, y: 332, s: 1.5 }, { armL: -26, elbowL: 84, armR: 128, elbowR: 14 }, { top: d(C.pink), legs: d(C.navy2), skin: d(C.skin), hair: C.navy, ink: C.navy }), g({ x: 262, y: 190 }, line('M0 0V-54', d(C.navy3), 5), path('M2 -54L52 -40L2 -26Z', d(C.pink)))];
  }),
];
const stepping = (t: number, ph: number) => (t < 0.28 || t > 0.8 ? Math.sin((t * 9 + ph) * TAU) * 26 : 0);
const photo_ = (x: number, y: number, w: number, ht: number) => photo(w, ht, C.sky, C.teal, C.yellow, { x, y });
