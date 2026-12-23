import { loop, type Kid, type Num, type Str } from '../engine.ts';
import { clamp, k, lerp, on, osc, random, rep, shake, spring, TAU, type Fn } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { blend, block, box, browser, buddy, card, circ, dashed, drawn, during, finger, g, handset, HEART, line, oval, path, photo, pointer, rect, star, text, tick, trace, tree, window_, words } from '../parts.ts';

const POP = [C.yellow, C.pink, C.teal, C.orange];
const check = trace([[-18, 2], [-5, 15], [20, -14]]);
const burst = (at: number, n: number, far: number, colors: string[], p = {}): Kid => g(p, ...rep(n, i => { const a = (i / n) * TAU, d = k([at, far * 0.35], [at + 0.16, far, 'out']); return circ(6, colors[i % colors.length], { x: t => Math.sin(a) * d(t), y: t => -Math.cos(a) * d(t), s: k([at, 0], [at + 0.03, 1.3], [at + 0.18, 0]) }); }));
const row = (y: Num, c: Str, p = {}): Kid => g({ y, ...p }, box(172, 58, C.white, { x: 100, y: 29, rx: 14 }), circ(17, c, { x: 40, y: 29 }), words(68, 17, [92, 62], C.navy, 18, 8));

export default [
  loop('cardstack', 4.5, C.sky, 0.12, () => {
    // Three cards deep. Each flick sends the top one away and the pile steps forward.
    const s = k([0.1, 0], [0.26, 1, 'in'], [0.42, 1], [0.58, 2, 'in'], [0.74, 2], [0.9, 3, 'in'], [0.9999, 3], [1, 0, 'hold']);
    return [...rep(6, j => { const i = 5 - j, d = (t: number) => i - s(t); return g({ x: t => 200 + Math.max(0, -d(t)) * (i % 2 ? -380 : 380), y: t => 180 + Math.max(0, d(t)) * 26, r: t => Math.max(0, -d(t)) * (i % 2 ? -26 : 26), s: t => 1 - clamp(d(t), 0, 4) * 0.08, o: t => clamp(3.4 - d(t)) }, box(220, 240, C.navy, { rx: 28 }), box(204, 224, POP[i % 3], { rx: 21 }), star(5 + (i % 3) * 2, 62, 30, C.cream, { y: -14 })); }), finger(t => 210 + (s(t) % 1) * (Math.floor(s(t)) % 2 ? -150 : 150), 270, () => 1, { o: t => during(0.06, 0.24, 0.04)(t) + during(0.38, 0.56, 0.04)(t) + during(0.7, 0.88, 0.04)(t) })];
  }),
  loop('dragdismiss', 4, C.yellow, 0.36, () => {
    // First pull is too small and springs back. The second goes far enough.
    const y = k([0.08, 0], [0.2, 60, 'sine'], [0.24, 60], [0.32, -8, 'out'], [0.38, 0], [0.46, 0], [0.62, 150, 'sine'], [0.7, 380, 'in'], [0.9, 380], [0.98, 0, 'out']);
    return [handset(C.sky, rect(0, 0, 200, 340, C.sky), ...rep(3, i => photo(168, 92, POP[i], C.navy2, C.cream, { x: 16, y: 16 + i * 106 })), rect(0, 0, 200, 340, C.navy, { o: t => 0.55 * (1 - clamp(y(t) / 330)) }), g({ y: t => 50 + y(t) }, rect(0, 0, 200, 400, C.cream, { rx: 24 }), rect(76, 12, 48, 7, C.navy3, { rx: 3.5 }), photo(164, 110, C.pink, C.orange, C.yellow, { x: 18, y: 36 }), words(18, 166, [160, 120, 146], C.navy, 24, 11))), finger(200, t => 106 + y(t), () => 1, { o: t => during(0.05, 0.24, 0.03)(t) + during(0.43, 0.66, 0.03)(t) })];
  }),
  loop('bottomsheet', 4.4, C.orange, 0.36, () => {
    const y = k([0.06, 340], [0.2, 214, 'back'], [0.34, 214], [0.5, 60, 'back'], [0.7, 60], [0.84, 340, 'in']);
    return [handset(C.sky, rect(0, 0, 200, 340, C.sky), line('M-10 80L90 130L210 60M60 -10L90 130L70 350M90 130L210 250', C.white, 16), path('M0 0C-30 -34 -22 -62 0 -62S30 -34 0 0Z', C.pink, { x: 90, y: 128 }), circ(9, C.cream, { x: 90, y: 88 }), g({ y }, rect(0, 0, 200, 440, C.navy, { rx: 24 }), rect(76, 12, 48, 7, C.yellow, { rx: 3.5 }), words(20, 40, [120, 160], C.cream, 24, 12), ...rep(4, i => rect(20 + (i % 2) * 84, 100 + Math.floor(i / 2) * 84, 76, 74, POP[i], { rx: 14 })))), finger(200, t => 54 + y(t), () => 1, { o: t => during(0.31, 0.5, 0.03)(t) })];
  }),
  loop('sidedrawer', 4, C.pink, 0.4, () => { const u = k([0.12, 0], [0.3, 1, 'expo'], [0.68, 1], [0.84, 0]); return [handset(C.navy, g({ x: t => u(t) * 128 }, rect(0, 0, 200, 340, C.cream), ...rep(3, i => rect(18, 20 + i * 10, 28, 5, C.navy, { rx: 2 })), photo(168, 120, C.sky, C.teal, C.yellow, { x: 16, y: 62 }), words(16, 202, [160, 130, 150, 90], C.navy, 26, 11), rect(0, 0, 200, 340, C.navy, { o: t => u(t) * 0.45 })), g({ x: t => (u(t) - 1) * 128 }, rect(0, 0, 128, 340, C.yellow), circ(22, C.navy, { x: 36, y: 44 }), ...rep(4, i => g({ y: 96 + i * 46, x: t => (1 - clamp(u(t) * 1.6 - i * 0.18)) * -60 }, circ(8, C.pink, { x: 26, y: 6 }), rect(46, 0, 60 - (i % 2) * 14, 12, C.navy, { rx: 6 }))))), finger(133, 57, k([0.06, 0], [0.1, 1], [0.14, 0]), { o: during(0.03, 0.18, 0.03) })]; }),
  loop('hamburger', 2.6, C.teal, 0.1, () => {
    const pinch = k([0.12, 0], [0.22, 1], [0.6, 1], [0.76, 0]), turn = k([0.22, 0], [0.36, 1, 'back'], [0.48, 1], [0.6, 0, 'in']);
    const bar = (s: number) => g({ y: t => s * 44 * (1 - pinch(t)), r: t => s * -45 * turn(t) }, box(150, 24, C.yellow, { rx: 12 }));
    return [box(270, 270, C.navy, { x: 200, y: 200, rx: 60 }), g({ x: 200, y: 200 }, bar(-1), g({ s: t => 1 - pinch(t) * 0.02, o: t => (turn(t) > 0.02 ? 0 : 1) }, box(150, 24, C.yellow, { rx: 12 })), bar(1))];
  }),
  loop('megamenu', 4, C.navy, 0.45, () => {
    const u = k([0.18, 0], [0.3, 1, 'expo'], [0.76, 1], [0.86, 0]);
    return [browser(340, 300, { x: 30, y: 66 }, C.cream, rect(0, 48, 340, 260, C.sky), words(24, 90, [200, 150], C.navy, 34, 18), ...rep(4, i => rect(24 + i * 74, 18, 52, 12, t => (i === 1 && u(t) > 0.1 ? C.pink : C.navy), { rx: 6 })), g({ clip: rect(0, 46, 340, t => u(t) * 190, '#fff') }, rect(0, 46, 340, 190, C.white), ...rep(12, i => { const c = i % 4, r = Math.floor(i / 4), a = 0.24 + c * 0.03 + r * 0.025; return g({ x: 24 + c * 78, y: k([a, 84 + r * 46], [a + 0.1, 64 + r * 54, 'out']), o: k([a, 0], [a + 0.08, 1], [0.76, 1], [0.84, 0]) }, r ? null : box(60, 44, POP[c], { x: 30, y: 24, rx: 10 }), r ? words(0, 14, [58, 44], C.navy, 18, 8) : null); }))), pointer({ x: k([0, 250], [0.16, 148], [0.8, 156], [1, 250]), y: k([0, 330], [0.16, 118], [0.8, 122], [1, 330]) })];
  }),
  loop('tooltipanim', 3.4, C.yellow, 0.45, () => {
    const u = k([0.38, 0], [0.46, 1, 'back'], [0.76, 1], [0.82, 0]);
    return [g({ x: 200, y: 262 }, circ(52, C.navy), text('?', 64, C.cream, { y: 22 })), circ(66, 'none', { x: 200, y: 262, stroke: C.navy, 'stroke-width': 5, pathLength: 100, 'stroke-dasharray': '100 100', 'stroke-dashoffset': k([0.2, 100], [0.38, 0, 'lin'], [0.8, 0], [0.86, 100]), r: -90, o: on(0.2, 0.85) }), g({ x: 200, y: t => 172 + (1 - u(t)) * 18, s: t => 0.86 + u(t) * 0.14, o: t => clamp(u(t)) }, path('M-15 -2L0 18L15 -2Z', C.pink), box(210, 92, C.pink, { y: -46, rx: 22 }), words(-80, -66, [160, 110], C.cream, 24, 12)), pointer({ x: k([0, 330], [0.18, 214], [0.78, 214], [1, 330]), y: k([0, 370], [0.18, 274], [0.78, 274], [1, 370]) })];
  }),
  loop('tabindicator', 4, C.navy, 0.1, () => {
    // The leading edge leaves first and the trailing edge catches up, so the pill stretches.
    const a = [0.1, 0.4, 0.7], pos = (lag: number, back: number): Fn => k([a[0] + lag, 0], [a[0] + lag + 0.12, 1, 'expo'], [a[1] + lag, 1], [a[1] + lag + 0.12, 2, 'expo'], [a[2] + back, 2], [a[2] + back + 0.14, 0, 'expo']), hi = pos(0, 0.05), lo = pos(0.05, 0), near = (t: number, i: number) => clamp(1 - Math.abs((hi(t) + lo(t)) / 2 - i));
    return [box(340, 92, C.navy2, { x: 200, y: 130, rx: 46 }), rect(t => 40 + lo(t) * 108, 94, t => 104 + (hi(t) - lo(t)) * 108, 72, C.yellow, { rx: 36 }), ...rep(3, i => g({ x: 92 + i * 108, y: 130 }, [path('M-22 4L0 -18L22 4V22H-22Z', t => mix(C.cream, C.navy, near(t, i))), path(HEART, t => mix(C.cream, C.navy, near(t, i)), { s: 0.62 }), star(5, 25, 12, t => mix(C.cream, C.navy, near(t, i)))][i])), ...rep(3, i => g({ x: 200, y: 280, o: t => clamp(near(t, i) * 2 - 1) }, box(340, 150, POP[i], { rx: 24 }), words(-140, -40, [200, 260, 160], C.navy, 32, 14)))];
  }),
  loop('checkboxanim', 2.8, C.cream, 0.4, () => {
    const a = 0.22, f = k([a, 0], [a + 0.08, 1, 'back'], [0.84, 1], [0.92, 0]);
    return [g({ x: 200, y: 200, s: k([a - 0.06, 1], [a, 0.88], [a + 0.12, 1.06, 'out'], [a + 0.2, 1]) }, burst(a + 0.1, 10, 128, [C.yellow, C.pink, C.orange]), box(150, 150, C.white, { rx: 38, stroke: C.navy, 'stroke-width': 12 }), g({ s: f }, box(150, 150, C.teal, { rx: 38, stroke: C.navy, 'stroke-width': 12 })), g({ s: 2.4 }, drawn(check, k([a + 0.06, 0], [a + 0.2, 1, 'out'], [0.84, 1], [0.92, 0]), C.navy, 9, { o: on(a + 0.06, 0.91) }))), finger(214, 220, k([a - 0.06, 0], [a, 1], [a + 0.04, 0]), { o: during(0.08, a + 0.08, 0.05) })];
  }),
  loop('likeburst', 2.6, C.navy, 0.42, () => {
    const a = 0.24, s = k([a - 0.08, 1], [a, 0.5], [a + 0.1, 1.4, 'out'], [a + 0.18, 0.92], [a + 0.24, 1]);
    return [circ(k([a, 0], [a + 0.12, 120, 'out']), 'none', { x: 200, y: 200, stroke: C.pink, 'stroke-width': k([a, 60], [a + 0.18, 0, 'out']), o: on(a, a + 0.18) }), ...[0, 1].flatMap(j => rep(9, i => { const an = (i / 9 + j * 0.055) * TAU, d = k([a + 0.04, 70], [a + 0.3 + j * 0.05, 150 + j * 24, 'expo']); return circ(j ? 6 : 10, POP[(i + j) % 4], { x: t => 200 + Math.sin(an) * d(t), y: t => 200 - Math.cos(an) * d(t), s: k([a + 0.04, 0], [a + 0.08, 1], [a + 0.34, 0]) }); })), path(HEART, t => (on(a, 0.9)(t) ? C.pink : C.navy2), { x: 200, y: 208, s: t => s(t) * 1.9, stroke: t => (on(a, 0.9)(t) ? C.pink : C.navy3), 'stroke-width': 3 })];
  }),
  loop('buttonloading', 4, C.sky, 0.45, () => {
    const u = k([0.14, 0], [0.24, 1], [0.58, 1], [0.68, 0, 'back'], [1, 0]), done = on(0.58, 0.94);
    return [rect(t => 200 - lerp(125, 48, clamp(u(t))), 152, t => lerp(250, 96, clamp(u(t))), 96, t => (done(t) ? C.teal : C.navy), { rx: 48 }), g({ x: 200, y: 218, o: t => (t < 0.58 || t >= 0.94 ? 1 - clamp(u(t) * 3) : 0) }, text('Send', 52, C.cream)), g({ x: 200, y: 200, o: t => (u(t) > 0.85 && t < 0.58 ? 1 : 0), r: t => t * 360 * 4 }, line('M0 -28A28 28 0 1 1 -28 0', C.yellow, 9)), g({ x: 200, y: 200, s: 1.7 }, drawn(check, k([0.6, 0], [0.7, 1, 'out']), C.cream, 8, { o: on(0.6, 0.94) })), burst(0.6, 12, 120, [C.pink, C.yellow, C.white], { x: 200, y: 200 }), finger(230, 218, k([0.06, 0], [0.11, 1], [0.15, 0]), { o: during(0.02, 0.19, 0.03) })];
  }),
  loop('successstate', 3.6, C.yellow, 0.5, () => {
    const rnd = random(5), s = k([0.08, 0], [0.2, 1.14, 'out'], [0.28, 0.95], [0.34, 1], [0.9, 1], [0.98, 0, 'in']);
    return [rect(0, 0, 400, 400, C.teal, { o: k([0.12, 0], [0.24, 1], [0.88, 1], [0.98, 0]) }), ...rep(26, i => { const x = 20 + rnd() * 360, d = rnd() * 0.12, r = rnd() * 500; return box(12, 20, [C.pink, C.yellow, C.cream, C.orange][i % 4], { rx: 3, x: t => x + Math.sin(t * 12 + i) * 14, y: k([0.22 + d, -30], [0.8 + d, 440, 'quadIn']), r: t => r + t * 700 }); }), g({ x: 200, y: 200, s }, circ(92, C.navy), g({ s: 2.6 }, drawn(check, k([0.22, 0], [0.38, 1, 'out']), C.yellow, 9, { o: on(0.2, 1.1) })))];
  }),
  loop('errorshake', 2.8, C.cream, 0.32, () => {
    const x = shake(0.3, 0.3, 17, 3), bad = k([0.28, 0], [0.31, 1], [0.84, 1], [0.94, 0]);
    return [g({ x: t => x(t) }, box(290, 92, C.white, { x: 200, y: 196, rx: 26, stroke: t => mix(C.navy, C.pink, bad(t)), 'stroke-width': 8 }), ...rep(5, i => circ(10, C.navy, { x: 96 + i * 34, y: 196, s: k([0.02 + i * 0.045, 0], [0.05 + i * 0.045, 1, 'back'], [0.88, 1], [0.94, 0]) })), g({ x: 312, y: 196, s: bad }, circ(20, C.pink), line('M0 -9V2M0 10V10.5', C.white, 6)))
      , g({ x: x, o: bad }, words(62, 262, [190], C.pink, 20, 13))];
  }),
  loop('emptystate', 4, C.sky, 0.3, () => {
    // An open box, nothing in it but a moth, and a button that says what to do.
    const u = (t: number) => t * TAU;
    return [oval(110, 14, C.navy, { x: 200, y: 262, o: 0.2 }), path('M110 170L200 196L290 170V244L200 266L110 244Z', C.orange), path('M200 196L290 170V244L200 266Z', C.pink2), path('M110 170L200 144L290 170L200 196Z', C.navy), path('M110 170L200 196L176 222L84 194Z', C.yellow, {}), path('M290 170L200 196L224 222L316 194Z', C.yellow), dashed(t => `M200 176Q${(200 + Math.sin(u(t)) * 50).toFixed(1)} 130 ${(200 + Math.sin(u(t)) * 62).toFixed(1)} ${(92 + Math.sin(u(t) * 2) * 16).toFixed(1)}`, C.navy, 3, '2 9'), g({ x: t => 200 + Math.sin(u(t)) * 62, y: t => 88 + Math.sin(u(t) * 2) * 16, r: t => Math.cos(u(t)) * 14 }, ...[-1, 1].map(s => path('M0 0C10 -30 40 -26 34 -4C30 12 10 10 0 0Z', C.white, { sx: t => s * (0.55 + 0.45 * Math.abs(Math.sin(u(t) * 9))) })), oval(5, 13, C.navy)), g({ x: 200, y: 330, s: osc(1, 0.035, 2) }, box(150, 50, C.navy, { rx: 25 }), line('M0 -10V10M-10 0H10', C.yellow, 7))];
  }),
  loop('onboarding', 5, C.pink, 0.14, () => {
    const s = k([0.2, 0], [0.32, 1], [0.52, 1], [0.64, 2], [0.86, 2], [0.98, 0]);
    return [handset(C.cream, g({ x: t => -s(t) * 200 }, ...rep(3, i => g({ x: 100 + i * 200 }, circ(66, POP[i], { y: 108 }), g({ y: 108 }, [buddy(C.pink, { y: 44, r: osc(0, 8, 5) }), g({ r: osc(0, 10, 5) }, path('M-34 24Q-26 12 -26 -8A26 26 0 0 1 26 -8Q26 12 34 24Z', C.navy), circ(8, C.navy, { y: 33 })), star(5, 44, 21, C.yellow, { s: osc(1, 0.12, 5) })][i]), words(-66, 204, [132, 96], C.navy, 24, 12)))), ...rep(3, i => circ(5, C.navy3, { x: 74 + i * 16, y: 272 })), rect(t => 69 + s(t) * 16, 267, 22, 10, C.navy, { rx: 5 }), box(150, 32, C.navy, { x: 100, y: 308, rx: 16 }), g({ x: 100, y: 308 }, line('M-10 0H10M3 -7L10 0L3 7', C.yellow, 5))), finger(212, 344, t => (during(0.16, 0.2, 0.02)(t) || during(0.48, 0.52, 0.02)(t)), { o: t => during(0.12, 0.24, 0.03)(t) + during(0.44, 0.56, 0.03)(t) })];
  }),
  loop('spotlight', 4.4, C.sky, 0.3, () => {
    const s = k([0.14, 0], [0.24, 0], [0.42, 1], [0.6, 1], [0.76, 2], [0.92, 2]), on1 = k([0.04, 0], [0.12, 1], [0.92, 1], [0.99, 0]), P = [[92, 118, 34], [200, 206, 66], [306, 310, 38]], at = (n: number) => (t: number) => { const i = Math.min(1, Math.floor(s(t))); return lerp(P[i][n], P[i + 1][n], s(t) - i); };
    const X = at(0), Y = at(1), R = (t: number) => lerp(340, at(2)(t), on1(t));
    return [browser(340, 300, { x: 30, y: 66 }, C.cream, circ(20, C.pink, { x: 62, y: 52 }), words(104, 40, [180, 130], C.navy, 22, 11), box(110, 90, C.yellow, { x: 170, y: 140, rx: 16 }), star(5, 30, 14, C.orange, { x: 170, y: 142 }), box(84, 88, C.sky, { x: 58, y: 140, rx: 16 }), box(84, 88, C.sky, { x: 284, y: 140, rx: 16 }), circ(24, C.teal, { x: 276, y: 244 }), line('M268 244H284M276 236V252', C.navy, 5), words(24, 226, [170, 120], C.navy3, 22, 11)), path(t => { const r = R(t); return `M-10 -10H410V410H-10ZM${(X(t) - r).toFixed(1)} ${Y(t).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`; }, C.navy, { 'fill-rule': 'evenodd', o: t => on1(t) * 0.8 }), circ(t => R(t) + 6, 'none', { x: X, y: Y, stroke: C.yellow, 'stroke-width': 5, o: on1 })];
  }),
  loop('splashscreen', 4, C.navy, 0.35, () => {
    const s = k([0.06, 0], [0.2, 1.15, 'out'], [0.28, 1], [0.48, 1], [0.54, 0.84], [0.66, 9, 'in']);
    return [handset(C.cream, photo(168, 110, C.sky, C.teal, C.yellow, { x: 16, y: 40 }), words(16, 166, [150, 110], C.navy, 24, 12), ...rep(2, i => rect(16 + i * 88, 220, 80, 90, [C.pink, C.orange][i], { rx: 14 })), g({ o: k([0.58, 1], [0.66, 0], [0.94, 0], [0.99, 1]) }, rect(0, 0, 200, 340, C.yellow), g({ x: 100, y: 170, s: t => (t > 0.9 ? 0 : s(t)) }, circ(54, C.navy), star(5, 36, 16, C.yellow, { r: k([0.08, -120], [0.34, 0, 'back']) }))))];
  }),
  loop('preloader', 4, C.navy, 0.4, () => {
    const u = k([0.03, 0], [0.24, 0.35], [0.36, 0.42], [0.58, 1]), up = k([0.64, 0], [0.78, 1], [0.99, 1], [1, 0, 'hold']), steps = [0, 12, 27, 35, 42, 68, 89, 100], at = (i: number) => { let t = 0; while (u(t) * 100 < steps[i] && t < 0.6) t += 0.005; return t; };
    return [rect(0, 0, 400, 400, C.pink), g({ x: 200, y: t => 260 + (1 - up(t)) * 90, s: 1.7 }, buddy(C.yellow)), g({ y: t => up(t) * -410 }, rect(0, 0, 400, 404, C.navy), ...steps.map((n, i) => g({ o: on(i ? at(i) : 0, i < 7 ? at(i + 1) : 1.1) }, text(String(n), 150, C.yellow, { x: 200, y: 238 }))), rect(0, 384, t => Math.max(0.1, u(t) * 400), 20, C.pink))];
  }),
  loop('optimisticui', 4.6, C.sky, 0.3, () => {
    // Heart fills at once. The request is still travelling, and only then does the tick arrive.
    const a = 0.16, go = k([a, 0], [0.42, 1, 'sine'], [0.48, 1], [0.7, 0, 'sine']);
    return [box(200, 230, C.white, { x: 120, y: 200, rx: 26 }), photo(168, 112, C.yellow, C.orange, C.pink, { x: 36, y: 102 }), path(HEART, t => (on(a, 0.95)(t) ? C.pink : C.cream2), { x: 72, y: 262, s: k([a - 0.05, 0.8], [a, 0.6], [a + 0.06, 1.1, 'out'], [a + 0.12, 0.8]) }), rect(108, 250, 80, 13, C.navy, { rx: 6 }), g({ x: 330, y: 200 }, ...rep(3, i => g({ y: (i - 1) * 46 }, box(84, 38, C.navy, { rx: 10 }), circ(5, t => (t > 0.42 && t < 0.52 ? C.yellow : C.teal), { x: -26 }), rect(-10, -4, 36, 8, C.navy3, { rx: 4 })))), dashed('M226 200H284', C.navy, 4, '1 9'), circ(10, t => (t < 0.48 ? C.pink : C.teal), { x: t => 226 + go(t) * 58, y: 200, o: during(a, 0.72, 0.02) }), g({ x: 196, y: 288, s: k([0.7, 0], [0.77, 1, 'back'], [0.92, 1], [0.97, 0]) }, circ(17, C.teal), tick(C.white, 6, { s: 0.45 })), finger(82, 272, k([a - 0.05, 0], [a, 1], [a + 0.04, 0]), { o: during(0.06, a + 0.07, 0.04) })];
  }),
  loop('listreorder', 4.4, C.navy, 0.1, () => {
    const orders = [[2, 0, 3, 1], [0, 1, 2, 3], [3, 2, 1, 0]], lens = [70, 120, 180, 240];
    return rep(4, i => { const d = i * 0.012, y = (o: number) => 66 + orders[o][i] * 90; return g({ x: 200, y: k([0.12 + d, y(0)], [0.3 + d, y(1)], [0.44 + d, y(1)], [0.62 + d, y(2)], [0.76 + d, y(2)], [0.94 + d, y(0)]) }, box(300, 72, C.navy2, { rx: 20 }), rect(-134, -20, lens[i], 40, POP[i], { rx: 14 })); });
  }),
  loop('draganddrop', 4.4, C.cream, 0.42, () => {
    const lift = k([0.12, 0], [0.18, 1, 'back'], [0.62, 1], [0.7, 0, 'back']), y = k([0.18, 0], [0.56, 2, 'sine'], [0.99, 2], [1, 0, 'hold']), make = (i: number): Fn => k([0.18 + i * 0.16, i + 1], [0.32 + i * 0.16, i, 'back'], [0.99, i], [1, i + 1, 'hold']);
    const it = (c: string) => [box(270, 74, c, { rx: 20 }), circ(20, C.white, { x: -96 }), words(-58, -14, [130, 90], C.navy, 22, 10)];
    return [g({ o: k([0.9, 1], [0.95, 0], [0.99, 0], [1, 1]) }, box(270, 74, 'none', { x: 200, y: t => 90 + Math.round(y(t)) * 92, rx: 20, stroke: C.navy3, 'stroke-width': 4, 'stroke-dasharray': '3 11', 'stroke-linecap': 'round' }), ...[C.teal, C.pink].map((c, i) => g({ x: 200, y: t => 90 + make(i)(t) * 92 }, ...it(c))), g({ x: 200, y: t => 90 + y(t) * 92 }, box(270, 74, C.navy, { rx: 20, y: t => 8 + lift(t) * 14, o: t => clamp(lift(t)) * 0.22 }), g({ s: t => 1 + lift(t) * 0.07, r: t => lift(t) * -3 }, ...it(C.yellow)))), finger(290, t => 106 + y(t) * 92, lift, { o: during(0.05, 0.72, 0.04) })];
  }),
  loop('pickuplift', 2.8, C.teal, 0.36, () => { const u = k([0.16, 0], [0.28, 1, 'back'], [0.6, 1], [0.72, 0]); return [box(210, 150, C.navy, { x: t => 200 + u(t) * 6, y: t => 206 + u(t) * 44, rx: 28, o: t => 0.42 - u(t) * 0.18, s: t => 1 - u(t) * 0.06, blur: t => 2 + clamp(u(t)) * 12 }), g({ x: 200, y: t => 200 - u(t) * 22, s: t => 1 + u(t) * 0.12 }, box(210, 150, C.yellow, { rx: 28 }), photo(178, 78, C.pink, C.navy2, C.cream, { x: -89, y: -60 }), words(-86, 36, [120], C.navy, 20, 12)), finger(262, t => 236 - u(t) * 24, u, { o: during(0.08, 0.78, 0.05) })]; }),
  loop('infinitescroll', 5, C.pink, 0.3, () => {
    // Reach the last row, wait a beat, and there is always more.
    const s = k([0.03, 0], [0.26, 176], [0.42, 176], [0.62, 420], [0.76, 420], [0.98, 596]), born = [0, 0, 0, 0, 0, 0, 0.36, 0.38, 0.4, 0.42, 0.7, 0.72, 0.74, 0.76];
    return [handset(C.navy2, g({ y: t => -s(t) }, ...rep(14, i => row(10 + i * 68, POP[i % 4], born[i] ? { o: k([born[i], 0], [born[i] + 0.05, 1], [0.999, 1], [1, 0]), x: k([born[i], 0], [born[i] + 0.001, 0]) } : {})), ...[6, 10].map((n, i) => g({ x: 100, y: 36 + n * 68, o: during([0.24, 0.6][i], [0.38, 0.72][i], 0.02), r: t => t * 2600 }, line('M0 -17A17 17 0 1 1 -17 0', C.yellow, 6))))), box(7, 70, C.navy, { x: 330, rx: 3.5, y: t => 90 + (s(t) < 177 ? s(t) * 0.9 : s(t) < 421 ? 100 + (s(t) - 176) * 0.4 : 150 + (s(t) - 420) * 0.3) })];
  }),
  loop('imagelazyfade', 3.6, C.cream, 0.6, () => {
    const pic = () => [rect(60, 60, 280, 280, C.sky), circ(44, C.yellow, { x: 260, y: 136 }), path('M60 260L140 150L216 260L260 206L340 290V340H60Z', C.pink), path('M60 300Q140 250 220 300T340 290V340H60Z', C.teal), tree({ x: 120, y: 324, s: 1 }, C.navy)], u = k([0.3, 0], [0.62, 1], [0.92, 1], [0.99, 0]);
    return [g({ clip: window_(60, 60, 280, 280, 30) }, rect(0, 0, 400, 400, C.sky), g({ blur: t => (1 - u(t)) * 26 + 0.01, s: t => 1.12 - 0.12 * u(t), x: t => (1 - u(t)) * -24, y: t => (1 - u(t)) * -24 }, ...pic())), rect(60, 362, 280, 8, C.cream2, { rx: 4 }), rect(60, 362, t => 0.1 + 280 * k([0.04, 0], [0.32, 1, 'sine'])(t), 8, C.navy, { rx: 4, o: k([0.34, 1], [0.44, 0], [0.98, 0], [1, 1]) })];
  }),
  loop('textreveal', 3.6, C.yellow, 0.4, () => [['Say', C.navy, 150], ['hello', C.pink2, 280]].map(([w, c, y], r) => { const up = (i: number): Fn => k([0.05 + r * 0.1 + i * 0.03, 150], [0.24 + r * 0.1 + i * 0.03, 0, 'expo'], [0.78 + i * 0.012, 0], [0.92 + i * 0.012, -150, 'in']); return g({ clip: window_(0, (y as number) - 104, 400, 132) }, ...[...(w as string)].map((ch, i, a) => g({ x: 200 + (i - (a.length - 1) / 2) * (r ? 68 : 84), y: t => (y as number) + up(i)(t) }, text(ch, 116, c as string)))); })),
  loop('imagereveal', 3.8, C.cream, 0.5, () => {
    const w = k([0.06, 0], [0.24, 280], [0.94, 280], [1, 0]), off = k([0.26, 0], [0.46, 280], [0.94, 280], [1, 280]);
    return [g({ clip: rect(60, 80, t => (t < 0.25 ? 0 : off(t)), 240, '#fff') }, g({ x: 200, y: 200, s: k([0.26, 1.35], [0.62, 1, 'out']) }, photo(280, 240, C.pink, C.navy, C.yellow, { x: -140, y: -120 })), rect(60, 80, 280, 240, C.cream, { o: k([0.88, 0], [0.95, 1]) })), rect(t => 60 + (t > 0.9 ? 280 : off(t)), 80, t => Math.max(0, w(t) - (t > 0.9 ? 280 : off(t))), 240, C.orange)];
  }),
  loop('hoverreveal', 5, C.navy, 0.3, () => {
    const y = k([0.04, 90], [0.22, 100], [0.36, 200], [0.52, 200], [0.66, 300], [0.84, 300], [0.98, 90]), x = (t: number) => 200 + Math.sin(t * TAU * 2) * 40, near = (i: number) => (t: number) => clamp(1.5 - Math.abs(y(t) - (100 + i * 100)) / 36), lx = spring(x, 5, 60, 11), ly = spring(y, 5, 60, 11);
    return [...['Rome', 'Oslo', 'Lima'].flatMap((w, i) => [g({ x: t => 104 + near(i)(t) * 18, y: 118 + i * 100 }, text(w, 56, t => mix(C.navy3, C.cream, near(i)(t)))), rect(30, 148 + i * 100, 340, 3, C.navy2)]), g({ x: t => lx(t) + 66, y: ly, r: t => (x(t) - lx(t)) * 0.3 }, ...rep(3, i => g({ s: near(i), o: t => clamp(near(i)(t) * 3) }, photo(130, 150, [C.yellow, C.sky, C.pink][i], [C.orange, C.teal, C.navy2][i], [C.pink, C.yellow, C.cream][i], { x: -65, y: -75 })))), pointer({ x, y })];
  }),
  loop('textscrub', 5, C.orange, 0.4, () => {
    // The scroll bar is the playhead: down plays it, up rewinds it.
    const s = k([0.04, 0], [0.3, 0.5], [0.38, 0.5], [0.5, 0.2], [0.58, 0.2], [0.84, 1], [0.9, 1], [0.99, 0]);
    return [box(280, 250, C.navy, { x: 166, y: 176, rx: 22 }), g({ clip: window_(38, 63, 256, 226, 12) }, rect(38, 63, 256, 226, C.sky), rect(38, 240, 256, 60, C.teal), path('M0 0Q-30 -60 0 -100Q30 -60 0 0Z', C.pink, { x: 166, y: t => 240 - s(t) * 130, s: 0.9 }), circ(10, C.cream, { x: 166, y: t => 186 - s(t) * 130 }), path('M-14 0L0 44L14 0Z', C.yellow, { x: 166, y: t => 240 - s(t) * 130, s: t => clamp(s(t) * 6) }), ...rep(5, i => circ(16, C.white, { x: 126 + i * 20, y: 244, s: t => clamp(s(t) * 3) * (1.2 - 0.2 * (i % 2)) }))), rect(38, 324, 256, 12, C.navy, { rx: 6 }), circ(14, C.yellow, { x: t => 38 + s(t) * 256, y: 330 }), box(26, 290, C.navy, { x: 354, y: 196, rx: 13 }), box(26, 70, C.yellow, { x: 354, y: t => 86 + s(t) * 220, rx: 13 })];
  }),
  loop('webgl', 4, C.navy, 0.2, () => {
    // A picture cut into a mesh that bulges as a wave passes under it.
    const N = 7, X = (i: number, j: number, t: number) => 70 + i * 37 + Math.sin(t * TAU + j * 0.8 + i * 0.3) * 13, Y = (i: number, j: number, t: number) => 70 + j * 37 + Math.cos(t * TAU + i * 0.9) * 13;
    const col = (i: number, j: number) => (Math.hypot(i - 5, j - 2.2) < 1.5 ? C.yellow : j > 4.6 + Math.sin(i * 0.9) * 1 ? C.teal : j > 3.4 + Math.sin(i * 0.8 + 1) * 1.2 ? C.pink : C.sky);
    return rep(N * N, n => { const i = n % N, j = Math.floor(n / N); return path(t => `M${X(i, j, t).toFixed(0)} ${Y(i, j, t).toFixed(0)}L${X(i + 1, j, t).toFixed(0)} ${Y(i + 1, j, t).toFixed(0)}L${X(i + 1, j + 1, t).toFixed(0)} ${Y(i + 1, j + 1, t).toFixed(0)}L${X(i, j + 1, t).toFixed(0)} ${Y(i, j + 1, t).toFixed(0)}Z`, col(i, j), { stroke: C.navy, 'stroke-width': 2 }); });
  }),
  loop('gradientmesh', 7, C.pink, 0.1, () => [[C.yellow, 130, 0, 100, 1], [C.orange, 120, 0.3, 120, 1], [C.teal, 120, 0.55, 130, 1], [C.navy2, 90, 0.8, 140, 1], [C.pink, 90, 0.15, 60, 2]].map(([c, r, p, a, m]) => circ(r as number, c as string, { blur: 46, x: t => 200 + Math.sin((t * (m as number) + (p as number)) * TAU) * (a as number) * 1.2, y: t => 200 + Math.cos((t * (m as number) + (p as number)) * TAU) * (a as number) }))),
  loop('noisegrain', 1.2, C.orange, 0.1, () => {
    const rnd = random(21), set = () => { let d = ''; rep(330, () => { d += `M${Math.floor(200 + rnd() * 200)} ${Math.floor(rnd() * 400)}h3v3h-3z`; }); return d; };
    const scene = () => [circ(92, C.yellow, { x: 200, y: 190 }), path('M0 300Q100 240 200 290T400 270V400H0Z', C.pink2), path('M0 350Q120 300 240 345T400 330V400H0Z', C.navy)];
    return [...scene(), ...rep(6, f => g({ o: on(f / 6, (f + 1) / 6) }, path(set(), C.navy, { o: 0.32 }), path(set(), C.white, { o: 0.32 }))), line('M200 0V400', C.cream, 5)];
  }),
  loop('neumorphism', 3.6, C.cream, 0.1, () => {
    const u = k([0.26, 0], [0.36, 1], [0.66, 1], [0.76, 0]), dark = mix(C.cream, C.navy, 0.3), sh = (x: number, y: number, r: number) => [circ(r, dark, { x: x + 13, y: y + 13, blur: 10, o: t => 1 - u(t) }), circ(r, C.white, { x: x - 13, y: y - 13, blur: 10, o: t => 1 - u(t) })];
    return [...sh(200, 200, 100), circ(100, C.cream, { x: 200, y: 200 }), g({ clip: circ(100, '#fff', { x: 200, y: 200 }), o: u }, circ(112, 'none', { x: 208, y: 208, stroke: dark, 'stroke-width': 26, blur: 9 }), circ(112, 'none', { x: 192, y: 192, stroke: C.white, 'stroke-width': 26, blur: 9 }), circ(94, C.cream, { x: 200, y: 200, blur: 9 })), g({ x: 200, y: 200, s: t => 1 - u(t) * 0.06 }, line('M0 -40V-6', t => mix(C.navy3, C.pink, u(t)), 11), line('M-24 -28A37 37 0 1 0 24 -28', t => mix(C.navy3, C.pink, u(t)), 11)), finger(230, 236, k([0.2, 0], [0.28, 1], [0.38, 0]), { o: t => during(0.14, 0.42, 0.05)(t) })];
  }),
  loop('skeuomorphic', 4, C.pink2, 0.4, () => {
    const a = k([0.08, -120], [0.36, 90, 'sine'], [0.56, 90], [0.86, -120, 'sine']);
    return [box(330, 330, C.orange, { x: 200, y: 200, rx: 40 }), box(302, 302, 'none', { x: 200, y: 200, rx: 30, stroke: C.cream, 'stroke-width': 4, 'stroke-dasharray': '11 9' }), ...[[74, 74], [326, 74], [74, 326], [326, 326]].map(([x, y], i) => g({ x, y, r: i * 40 }, circ(11, C.cream2, { stroke: C.navy2, 'stroke-width': 3 }), line('M-6 0H6', C.navy2, 3))), ...rep(11, i => { const an = -120 + i * 24; return g({ x: 200, y: 200, r: an }, box(6, 16, t => (a(t) >= an - 1 ? C.yellow : C.navy2), { y: -112, rx: 3 })); }), circ(88, C.navy, { x: 200, y: 212, o: 0.4 }), circ(88, C.navy, { x: 200, y: 200 }), g({ x: 200, y: 200, r: a }, circ(72, C.navy2), circ(58, C.navy3), path('M0 0L-22 -53A58 58 0 0 1 22 -53Z', C.white, { o: 0.35, r: 40 }), path('M0 0L-22 53A58 58 0 0 0 22 53Z', C.white, { o: 0.35, r: 40 }), box(9, 34, C.yellow, { y: -50, rx: 4 }))];
  }),
  loop('bentogrid', 4, C.navy, 0.3, () => {
    const tile = (x: number, y: number, w: number, ht: number, c: string, d: number, ...kids: Kid[]) => g({ x: x + w / 2, y: y + ht / 2, s: k([d, 0], [d + 0.12, 1, 'back'], [0.92, 1], [0.98, 0]) }, box(w, ht, c, { rx: 24 }), ...kids);
    return [tile(24, 24, 226, 166, C.yellow, 0.02, ...rep(5, i => box(22, 100, C.navy, { x: -72 + i * 36, rx: 8, sy: osc(0.62, 0.32, 2, i * 0.13) }))), tile(262, 24, 114, 166, C.pink, 0.06, buddy(C.cream, { y: 46, r: osc(0, 9, 2) })), tile(24, 202, 114, 174, C.teal, 0.1, g({ r: t => t * 360 }, star(8, 40, 22, C.navy))), tile(150, 202, 110, 82, C.cream, 0.14, path(HEART, C.pink, { s: osc(0.7, 0.12, 4) })), tile(150, 296, 110, 80, C.orange, 0.18, box(64, 32, C.navy, { rx: 16 }), circ(12, C.cream, { x: k([0.4, -16], [0.46, 16], [0.7, 16], [0.76, -16]) })), tile(272, 202, 104, 174, C.sky, 0.22, circ(30, C.yellow, { y: osc(0, 36, 1) }), path('M-52 40Q-26 20 0 40T52 40V62Q52 87 28 87H-28Q-52 87 -52 62Z', C.navy2))];
  }),
  loop('darkmodeswitch', 4.4, C.cream, 0.36, () => {
    const u = k([0.16, 0], [0.4, 1], [0.6, 1], [0.84, 0]), page = (bg: string, ink: string, cardC: string, m: number) => g({}, rect(0, 0, 400, 400, bg), box(300, 176, cardC, { x: 200, y: 250, rx: 26 }), words(76, 196, [180, 240, 210, 130], ink, 30, 14), rect(50, 66, 130, 20, ink, { rx: 10 }), m ? path('M10 -30A30 30 0 1 0 28 14A24 24 0 0 1 10 -30Z', C.yellow, { x: 318, y: 78 }) : g({ x: 318, y: 78 }, circ(19, C.orange), ...rep(8, i => box(6, 12, C.orange, { rx: 3, x: Math.sin(i * 0.785) * 31, y: -Math.cos(i * 0.785) * 31, r: i * 45 }))));
    return [page(C.cream, C.navy, C.white, 0), g({ clip: circ(t => u(t) * 460, '#fff', { x: 318, y: 78 }) }, page(C.navy, C.cream, C.navy2, 1))];
  }),
  loop('focusring', 4, C.sky, 0.12, () => {
    // Tab, tab, tab: the ring goes where the keyboard is.
    const s = k([0.2, 0], [0.26, 1, 'out'], [0.44, 1], [0.5, 2, 'out'], [0.7, 2], [0.78, 0, 'out']), P = [[200, 82, 260, 64], [128, 182, 116, 82], [272, 182, 116, 82]], at = (n: number) => (t: number) => { const i = Math.min(1, Math.floor(s(t))); return lerp(P[i][n], P[i + 1][n], s(t) - i); }, press = (t: number) => (on(0.18, 0.24)(t) || on(0.42, 0.48)(t) || on(0.68, 0.74)(t) ? 1 : 0), m = 11;
    return [box(260, 64, C.white, { x: 200, y: 82, rx: 20 }), words(94, 76, [130], C.navy, 20, 13), box(116, 82, C.yellow, { x: 128, y: 182, rx: 20 }), box(116, 82, C.pink, { x: 272, y: 182, rx: 20 }), rect(t => at(0)(t) - at(2)(t) / 2 - m, t => at(1)(t) - at(3)(t) / 2 - m, t => at(2)(t) + m * 2, t => at(3)(t) + m * 2, 'none', { rx: 30, stroke: C.navy, 'stroke-width': 7 }), box(150, 82, C.navy, { x: 200, y: 328, rx: 18 }), g({ x: 200, y: t => 316 + press(t) * 9 }, box(150, 82, C.cream, { rx: 18, stroke: C.navy, 'stroke-width': 5 }), text('Tab', 44, C.navy, { y: 15 }))];
  }),
  loop('inputlabel', 4, C.pink, 0.42, () => {
    const u = k([0.14, 0], [0.22, 1, 'out'], [0.84, 1], [0.94, 0]);
    return [box(310, 104, C.cream, { x: 200, y: 210, rx: 24, stroke: t => mix(C.navy3, C.navy, u(t)), 'stroke-width': t => 5 + u(t) * 4 }), rect(66, 150, t => 0.1 + u(t) * 92, 16, C.cream), g({ x: t => lerp(146, 114, u(t)), y: t => lerp(226, 167, u(t)), s: t => lerp(1, 0.62, u(t)) }, text('Name', 50, t => mix(C.navy3, C.pink2, u(t)))), ...[...'Mina'].map((c, i) => g({ x: 92 + i * 44, y: 230, o: on(0.32 + i * 0.07, 0.84) }, text(c, 54, C.navy))), box(5, 54, C.navy, { y: 211, x: t => 74 + (t < 0.32 ? 0 : Math.min(4, Math.floor((t - 0.25) / 0.07)) * 44), o: t => (t > 0.22 && t < 0.84 && ((t < 0.62) || Math.floor(t * 16) % 2) ? 1 : 0) })];
  }),
  loop('notificationbadge', 3.8, C.sky, 0.3, () => {
    const hits = [0.12, 0.38, 0.6], s = k([0.12, 0], [0.2, 1.3, 'out'], [0.25, 1], [0.38, 1], [0.42, 1.35, 'out'], [0.48, 1], [0.6, 1], [0.64, 1.35, 'out'], [0.7, 1], [0.92, 1], [0.97, 0, 'in']);
    return [g({ x: 200, y: 214, r: t => hits.reduce((a, h) => a + (t > h ? Math.sin((t - h) * 70) * 16 * Math.exp(-(t - h) * 16) : 0), 0) }, box(210, 210, C.navy, { rx: 54 }), path('M-52 38Q-40 20 -40 -12A40 40 0 0 1 40 -12Q40 20 52 38Z', C.yellow), circ(13, C.yellow, { y: 52 })), g({ x: 300, y: 114, s }, circ(46, C.pink, { stroke: C.sky, 'stroke-width': 9 }), ...hits.map((h, i) => g({ o: on(h, hits[i + 1] ?? 1.1) }, text(String(i + 1), 52, C.white, { y: 18 }))))];
  }),
  loop('typingindicator', 1.8, C.pink, 0.2, () => [path('M96 122H304Q344 122 344 162V222Q344 262 304 262H150L104 306L108 262H96Q56 262 56 222V162Q56 122 96 122Z', C.cream), ...rep(3, i => { const u = (t: number) => clamp(1 - Math.abs((((t - i * 0.14) % 1) + 1) % 1 - 0.22) / 0.2), e = (t: number) => Math.sin((u(t) * Math.PI) / 2); return circ(20, t => mix(C.navy3, C.navy, e(t)), { x: 136 + i * 64, y: t => 202 - e(t) * 32 }); })]),
  loop('streamingtext', 4.6, C.navy, 0.5, () => {
    const rnd = random(8), W: [number, number, number][] = []; let x = 0, y = 0; rep(24, () => { const w = 28 + rnd() * 46; if (x + w > 290) { x = 0; y++; } W.push([x, y, w]); x += w + 12; });
    const at = (i: number) => 0.06 + (i / W.length) * 0.72;
    return [circ(20, C.yellow, { x: 64, y: 72 }), star(4, 14, 5, C.navy, { x: 64, y: 72, r: t => t * 360 }), ...W.map(([a, b, w], i) => rect(52 + a, 116 + b * 40, w, 18, C.cream, { rx: 9, o: k([at(i), 0], [at(i) + 0.1, 1], [0.92, 1], [0.98, 0]) })), circ(9, C.pink, { x: t => { const i = clamp(Math.floor(((t - 0.06) / 0.72) * W.length), 0, W.length - 1); return 52 + W[i][0] + W[i][2] + 16; }, y: t => 125 + W[clamp(Math.floor(((t - 0.06) / 0.72) * W.length), 0, W.length - 1)][1] * 40, o: during(0.04, 0.82, 0.02) })];
  }),
  loop('aishimmer', 3, C.navy, 0.2, () => {
    const ring = window_(40, 130, 320, 140, 44), cs = [C.pink, C.orange, C.yellow, C.teal, C.sky, C.pink];
    const sweep = () => g({ x: 200, y: 200, r: t => t * 360 }, ...rep(18, i => path('M0 0L-60 -300L60 -300Z', mix(cs[Math.floor(i / 3.6)], cs[Math.min(5, Math.floor(i / 3.6) + 1)], (i / 3.6) % 1), { r: i * 20 })));
    return [g({ clip: g({}, window_(20, 110, 360, 180, 60)), blur: 22, o: osc(0.8, 0.2, 2) }, sweep()), g({ clip: ring }, sweep()), box(300, 120, C.navy, { x: 200, y: 200, rx: 35 }), star(4, 32, 11, C.yellow, { x: 100, y: 200, s: osc(1, 0.16, 2) }), ...rep(3, i => rect(146, 170 + i * 24, [170, 130, 150][i], 13, C.cream, { rx: 6, o: osc(0.5, 0.32, 2, -i * 0.12) }))];
  }),
  loop('shimmer', 2.6, C.pink, 0.36, () => [box(280, 176, C.navy, { x: 200, y: 212, rx: 28, o: 0.3 }), box(280, 176, C.yellow, { x: 200, y: 200, rx: 28 }), g({ clip: window_(60, 112, 280, 176, 28) }, g({ x: k([0.12, -60], [0.62, 470, 'sine']), y: 200, r: 24 }, box(54, 380, C.white, { o: 0.75, rx: 0 }), box(16, 380, C.white, { x: 54, o: 0.6, rx: 0 }))), star(5, 26, 12, C.navy, { x: 104, y: 156 }), words(82, 226, [150, 100], C.navy, 24, 13)]),
  loop('gooey', 4, C.navy, 0.3, () => {
    // Two drops with a neck between them that thins and snaps.
    const d = (t: number) => 100 - 100 * Math.cos(t * TAU), R = 72, S = 46;
    return [path(t => { const x = Math.max(0.1, d(t)), q = clamp(1 - x / 176), w1 = lerp(12, R, q) * (x < 176 ? 1 : 0), top = 200 - w1; return `M120 ${(200 - R * 0.9).toFixed(1)}Q${(140 + x * 0.4).toFixed(1)} ${top.toFixed(1)} ${(140 + x).toFixed(1)} ${(200 - S * 0.95).toFixed(1)}V${(200 + S * 0.95).toFixed(1)}Q${(140 + x * 0.4).toFixed(1)} ${(400 - top).toFixed(1)} 120 ${(200 + R * 0.9).toFixed(1)}Z`; }, C.pink, { o: t => (d(t) < 172 ? 1 : 0) }), circ(t => R + clamp(1 - d(t) / 60) * 10, C.pink, { x: 130, y: 200 }), circ(S, C.pink, { x: t => 136 + d(t), y: 200 }), circ(9, C.white, { x: 104, y: 168, o: 0.8 }), circ(6, C.white, { x: t => 122 + d(t), y: 180, o: 0.8 })];
  }),
  loop('statetransition', 4, C.yellow, 0.36, () => {
    const u = k([0.14, 0], [0.4, 1], [0.6, 1], [0.86, 0]), L = blend(u);
    return [path('M-70 0V-70A70 70 0 0 1 70 -70V0', 'none', { stroke: C.navy, 'stroke-width': 26, x: 200, y: L(200, 170), 'stroke-linecap': 'round' }), box(60, 70, C.yellow, { x: 270, y: 157, o: t => (u(t) > 0.05 ? 1 : 0) }), box(210, 160, t => mix(C.pink, C.teal, u(t)), { x: 200, y: 268, rx: 32 }), circ(18, C.navy, { x: 200, y: 256 }), box(13, 40, C.navy, { x: 200, y: 278, rx: 6 })];
  }),
  loop('ambientui', 8, C.navy, 0.1, () => {
    const rnd = random(4);
    return [...rep(7, i => { const a = rnd(), x = 40 + rnd() * 320, y = 40 + rnd() * 320, r = 26 + rnd() * 50; return circ(r, [C.pink, C.teal, C.navy3][i % 3], { o: 0.34, x: osc(x, 26, 1, a), y: osc(y, 30, 1, a + 0.3), s: osc(1, 0.1, 1, a * 2) }); }), box(236, 150, C.cream, { x: 200, y: 200, rx: 26 }), words(112, 160, [130, 170], C.navy, 28, 14), box(90, 32, C.yellow, { x: 156, y: 240, rx: 16 })];
  }),
  loop('inlinevalidation', 5, C.sky, 0.72, () => {
    // Wrong while it is wrong, right the moment it is right.
    const n = (t: number) => Math.min(8, Math.floor(clamp((t - 0.06) / 0.56) * 8.99)), bad = k([0.3, 0], [0.33, 1], [0.6, 1], [0.63, 0]), good = k([0.62, 0], [0.68, 1, 'back'], [0.92, 1], [0.97, 0]), sh = shake(0.31, 0.16, 10, 2);
    return [g({ x: sh }, box(310, 96, C.white, { x: 200, y: 180, rx: 24, stroke: t => mix(mix(C.navy, C.pink, bad(t)), C.teal, clamp(good(t))), 'stroke-width': 8 }), ...rep(8, i => circ(9, C.navy, { x: 82 + i * 26, y: 180, o: t => (n(t) > i && t < 0.95 ? 1 : 0) })), g({ x: 318, y: 180, s: good }, circ(20, C.teal), tick(C.white, 7, { s: 0.55 })), g({ x: 318, y: 180, s: bad }, circ(20, C.pink), line('M-7 -7L7 7M7 -7L-7 7', C.white, 6))), rect(50, 250, 300, 12, C.white, { rx: 6 }), rect(50, 250, t => Math.max(0.1, (t < 0.95 ? n(t) : 0) * 37.5), 12, t => (n(t) < 8 ? C.pink : C.teal), { rx: 6 }), g({ o: bad }, words(50, 284, [180], C.pink2, 20, 12)), g({ o: t => clamp(good(t)) }, words(50, 284, [120], C.teal, 20, 12))];
  }),
  loop('colormorph', 5, C.yellow, 0.1, () => {
    const cyc = (cs: string[]) => (t: number) => { const u = t * 4, i = Math.floor(u) % 4, f = clamp((u - Math.floor(u) - 0.35) / 0.65); return mix(cs[i], cs[(i + 1) % 4], f * f * (3 - 2 * f)); };
    return [rect(0, 0, 400, 400, cyc([C.yellow, C.pink, C.navy, C.teal])), circ(110, cyc([C.pink, C.navy, C.teal, C.yellow]), { x: 200, y: 200 }), box(90, 90, cyc([C.cream, C.yellow, C.pink, C.navy]), { x: 200, y: 200, rx: 26 })];
  }),
  loop('popin', 3, C.teal, 0.4, () => [[120, 130, C.yellow, 0], [286, 112, C.pink, 0.09], [204, 236, C.navy, 0.18], [96, 312, C.orange, 0.27], [318, 300, C.cream, 0.36]].map(([x, y, c, d], i) => g({ x: x as number, y: y as number, s: k([0.06 + (d as number), 0], [0.15 + (d as number), 1.25, 'out'], [0.21 + (d as number), 0.93], [0.26 + (d as number), 1], [0.88, 1], [0.95, 0, 'in']), r: [-8, 6, 0, 8, -6][i] }, i === 2 ? g({}, box(130, 84, C.navy, { rx: 42 }), text('Pop', 48, C.yellow, { y: 16 })) : i === 3 ? path(HEART, c as string, { s: 1.4 }) : i === 4 ? star(8, 48, 34, c as string) : star(i ? 10 : 5, 52, i ? 40 : 24, c as string)))),
  loop('dropshadow', 4, C.cream, 0.36, () => {
    const h1 = (i: number): Fn => t => clamp(Math.sin((t - i * 0.12) * TAU) * 0.6 + 0.5);
    return rep(3, i => { const x = 88 + i * 112, u = h1(i); return g({ x }, box(84, 130, C.navy, { y: t => 218 + u(t) * 52, rx: 20, o: t => 0.4 - u(t) * 0.24, blur: t => 1.5 + u(t) * 13, s: t => 1 - u(t) * 0.05 }), box(84, 130, POP[i], { y: t => 206 - u(t) * 34, rx: 20, s: t => 1 + u(t) * 0.07 })); });
  }),
];
