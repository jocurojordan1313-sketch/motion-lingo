import { loop, type Kid, type Num, type Props, type Str } from '../engine.ts';
import { clamp, k, lerp, on, rep, spring, TAU, type Fn } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { box, buddy, circ, curve, dashed, drawn, finger, g, HEART, line, oval, path, phone, browser, photo, pointer, poly, rect, star, text, tick, trace, window_, words } from '../parts.ts';

const card = (w: number, ht: number, fill: Str, p: Props = {}, ...kids: Kid[]) => g(p, box(w, ht, fill, { rx: 18 }), ...kids);
const ease = (f: Fn, y: (v: number) => number, color: Str): Kid => line('M' + curve(60, u => [90 + u * 220, y(f(u))]).map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L'), color, 7);
/** A graph of the curve with a dot riding it, above a tile that moves by the same curve. */
const curveDemo = (id: string, bg: string, tile: string, f: Fn) => loop(id, 2.8, bg, 0.3, () => {
  const u = (t: number) => clamp((t - 0.1) / 0.5), back = k([0.8, 0], [0.86, 1], [0.94, 1], [1, 0]), y = (v: number) => 214 - v * 112;
  return [box(300, 210, C.cream, { x: 200, y: 145, rx: 22 }), line('M90 62V214H316', C.cream2, 5), dashed('M90 102H316', C.navy3, 3, '2 9'), ease(f, y, C.navy), circ(13, C.pink, { x: t => 90 + u(t) * 220, y: t => y(f(u(t))), s: t => 1 - back(t) }),
    line('M70 336H330', bg === C.navy ? C.cream : C.navy, 6), ...[84, 292].map(x => line(`M${x} 326V346`, bg === C.navy ? C.cream : C.navy, 6)), box(56, 56, tile, { x: t => lerp(84, 292, t > 0.9 ? 0 : f(u(t))), y: 300, rx: 16, s: t => (1 - back(t)) * 1 })];
});
const backIn: Fn = u => 2.70158 * u ** 3 - 1.70158 * u ** 2;
const bounceOut: Fn = u => { const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375; return n * (u -= 2.625 / d) * u + 0.984375; };
const elastic: Fn = u => (u <= 0 ? 0 : u >= 1 ? 1 : 2 ** (-9 * u) * Math.sin((u * 10 - 0.75) * (TAU / 3)) + 1);
/** Hills page content used wherever something has to scroll. */
const article = (n: number) => rep(n, i => g({ y: i * 150 }, photo(168, 84, [C.sky, C.yellow, C.pink][i % 3], [C.teal, C.orange, C.navy2][i % 3], [C.yellow, C.cream, C.yellow][i % 3], { x: 16, y: 16 }), words(16, 110, [140, 96])));

export default [
  loop('marquee', 4, C.yellow, 0.2, () => [-1, 1].flatMap((dir, r) => [box(460, 100, r ? C.pink : C.navy, { x: 200, y: 140 + r * 124, r: r ? 3 : -3 }), g({ x: 200, y: 166 + r * 124, r: r ? 3 : -3 }, g({ x: t => dir * (((t + (r ? 0.3 : 0)) % 1) * 400 - 200) }, ...rep(5, i => g({ x: (i - 2) * 400 }, text('LOOP', 74, r ? C.navy : C.yellow, { x: -90 }), star(5, 32, 14, r ? C.cream : C.pink, { x: 100, y: -26 })))))])),

  loop('accordion', 4.4, C.sky, 0.3, () => {
    const a = k([0.08, 0], [0.2, 1], [0.44, 1], [0.56, 0]), b = k([0.44, 0], [0.56, 1], [0.82, 1], [0.94, 0]), row = (y: Num, open: Fn, w: number) => g({ y }, rect(60, 0, 280, 62, C.navy, { rx: 14 }), rect(80, 25, w, 12, C.cream, { rx: 6 }), g({ x: 312, y: 31, r: t => open(t) * 180 }, line('M-9 -5L0 5L9 -5', C.yellow, 6)));
    const body = (y: Num, open: Fn, c: string) => g({ y }, g({ clip: rect(60, 0, 280, t => open(t) * 108, '#fff') }, rect(60, -20, 280, 122, c, { rx: 14 }), words(80, 24, [230, 200, 150], C.navy, 24)));
    return [body(100, a, C.yellow), body(t => 176 + a(t) * 108, b, C.pink), row(42, a, 120), row(t => 116 + a(t) * 108, b, 160), row(t => 190 + (a(t) + b(t)) * 108, () => 0, 96), row(t => 264 + (a(t) + b(t)) * 108, () => 0, 140)];
  }),

  loop('cardflip', 3.6, C.teal, 0.1, () => {
    const a = k([0.12, 0], [0.36, 180], [0.62, 180], [0.86, 360]), cs = (t: number) => Math.cos((a(t) * Math.PI) / 180), skew = (t: number) => Math.sin((a(t) * Math.PI) / 180) * 7;
    const side = (front: boolean, ...kids: Kid[]) => g({ sx: t => Math.max(0.015, Math.abs(cs(t))), kx: 0, o: t => (cs(t) >= 0 === front ? 1 : 0) }, ...kids);
    return [oval(t => 40 + 78 * Math.abs(cs(t)), 11, C.navy, { x: 200, y: 366, o: 0.35 }), g({ x: 200, y: 190, r: t => skew(t) * 0.5, s: t => 1 + Math.abs(skew(t)) * 0.012 }, side(true, box(210, 290, C.navy, { rx: 26 }), box(182, 262, C.yellow, { rx: 16 }), g({ y: 6 }, star(5, 74, 34, C.pink))), side(false, box(210, 290, C.navy, { rx: 26 }), box(182, 262, C.cream, { rx: 16 }), path(HEART, C.pink, { s: 1.5, y: -28 }), words(-60, 66, [120, 84], C.navy, 24)))];
  }),

  loop('choreography', 5, C.navy, 0.42, () => {
    // One path for the eye: headline, picture, button, each cued by the one before.
    const inn = (a: number, dx: number, dy: number, ...kids: Kid[]) => g({ x: k([a, dx], [a + 0.1, 0, 'back'], [0.88, 0], [0.96, -dx, 'in']), y: k([a, dy], [a + 0.1, 0, 'back'], [0.88, 0], [0.96, -dy, 'in']), o: k([a, 0], [a + 0.05, 1], [0.9, 1], [0.96, 0]) }, ...kids);
    const eye = trace([[84, 82], [306, 82], [220, 176], [120, 250], [120, 340], [270, 340]]), u = k([0.04, 0], [0.62, 1, 'sine']);
    return [box(340, 340, C.cream, { x: 200, y: 200, rx: 26 }), inn(0.05, -70, 0, rect(58, 62, 230, 38, C.navy, { rx: 10 })), inn(0.18, 70, 0, photo(284, 130, C.sky, C.teal, C.yellow, { x: 58, y: 118 })), inn(0.31, 0, 50, words(58, 268, [180, 130], C.navy3, 22)), inn(0.42, 0, 60, box(130, 46, C.pink, { x: 276, y: 332, rx: 23 }), tick(C.cream, 7, { x: 276, y: 332, s: 0.7 })), drawn(eye, u, C.orange, 5, { o: k([0, 0.8], [0.66, 0.8], [0.74, 0]) }), circ(12, C.orange, { x: t => eye.at(u(t))[0], y: t => eye.at(u(t))[1], o: k([0.03, 0], [0.05, 1], [0.66, 1], [0.74, 0]) })];
  }),

  loop('containertransform', 4, C.sky, 0.28, () => {
    const u = k([0.18, 0], [0.38, 1], [0.7, 1], [0.88, 0]), L = (a: number, b: number): Fn => t => lerp(a, b, u(t));
    const shape = path(t => { const x = L(104, 0)(t), y = L(182, 0)(t), w = L(84, 200)(t), ht = L(100, 340)(t), r = 14; return `M${(x + r).toFixed(1)} ${y.toFixed(1)}h${(w - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}v${(ht - 2 * r).toFixed(1)}q0 ${r} ${-r} ${r}h${(2 * r - w).toFixed(1)}q${-r} 0 ${-r} ${-r}v${(2 * r - ht).toFixed(1)}q0 ${-r} ${r} ${-r}z`; }, '#fff');
    return [phone({ x: 100, y: 30 }, C.cream, words(14, 22, [110], C.navy, 20, 14), ...[[12, 66], [104, 66], [12, 182]].map(([x, y], i) => rect(x, y, 84, 100, [C.yellow, C.teal, C.orange][i], { rx: 14 })), g({ clip: shape }, rect(0, 0, 200, 340, C.pink), circ(L(26, 52), C.yellow, { x: L(146, 100), y: L(226, 110) }), g({ o: k([0.3, 0], [0.4, 1], [0.7, 1], [0.76, 0]) }, words(24, 210, [152, 130, 146, 90], C.cream, 24, 11)))), finger(246, 262, k([0.08, 0], [0.13, 1], [0.18, 0]), { o: k([0.04, 0], [0.08, 1], [0.18, 1], [0.23, 0]) })];
  }),

  loop('cursortrail', 3, C.navy, 0.3, () => {
    const x: Fn = t => 200 + 130 * Math.sin(t * TAU), y: Fn = t => 196 + 100 * Math.sin(t * TAU * 2);
    return [...rep(16, i => { const j = 15 - i, d = 0.012 * (j + 1); return circ(19 - j * 1.05, mix(C.yellow, C.pink, j / 15), { x: t => x(t - d) + 8, y: t => y(t - d) + 10 }); }), pointer({ x, y })];
  }),

  loop('customcursor', 4, C.cream, 0.45, () => {
    const x = k([0, 60], [0.28, 206], [0.62, 206], [1, 60]), y = k([0, 330], [0.28, 170], [0.62, 170], [0.8, 340], [1, 330]), hov = k([0.24, 0], [0.32, 1, 'back'], [0.6, 1], [0.68, 0]);
    const lx = spring(x, 4, 90, 14), ly = spring(y, 4, 90, 14);
    return [photo(260, 180, C.pink, C.navy2, C.yellow, { x: 70, y: 80 }), words(70, 286, [200, 140], C.navy, 24, 12), g({ x: lx, y: ly }, circ(t => 24 + hov(t) * 32, C.yellow, { o: t => clamp(hov(t)) }), circ(t => 24 + hov(t) * 32, 'none', { stroke: C.navy, 'stroke-width': 5 }), g({ s: hov }, text('View', 32, C.navy, { y: 11 }))), circ(8, C.navy, { x, y, o: t => 1 - clamp(hov(t)) })];
  }),

  loop('durationtokens', 4, C.navy, 0.2, () => ([['fast', 0.07, C.yellow], ['base', 0.16, C.pink], ['slow', 0.34, C.teal]] as const).flatMap(([name, d, c], i) => { const y = 92 + i * 112; return [text(name, 38, c, { x: 78, y: y + 12 }), box(210, 60, C.navy2, { x: 258, y, rx: 30 }), rect(158, y - 5, 200 * (d / 0.34), 10, c, { rx: 5, o: 0.35 }), circ(23, c, { x: k([0.08, 183], [0.08 + d, 333], [0.55, 333], [0.55 + d, 183]), y })]; })),

  curveDemo('easeinback', C.yellow, C.navy, backIn),
  curveDemo('easeoutbounce', C.pink, C.yellow, bounceOut),
  curveDemo('easeoutelastic', C.teal, C.pink, elastic),
  curveDemo('easeoutexpo', C.navy, C.teal, u => (u >= 1 ? 1 : 1 - 2 ** (-10 * u))),
  curveDemo('easeinout', C.orange, C.yellow, u => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2)),

  loop('fade', 3.6, C.yellow, 0.3, () => { const o = k([0.08, 0], [0.32, 1, 'lin'], [0.62, 1], [0.86, 0, 'lin']); return [box(210, 210, 'none', { x: 200, y: 200, rx: 60, stroke: C.orange, 'stroke-width': 5, 'stroke-dasharray': '3 13', 'stroke-linecap': 'round' }), g({ x: 200, y: 296, o }, buddy(C.pink, { s: 2.1 }))]; }),

  loop('fadethrough', 4, C.sky, 0.2, () => {
    const pane = (a: number, b: number, c: number, d: number, wrap: boolean, ...kids: Kid[]) => g({ x: 100, y: 170, o: wrap ? k([a, 1], [b, 0], [c, 0], [d, 1]) : k([a, 0], [b, 1], [c, 1], [d, 0]), s: wrap ? k([b, 1], [c, 0.86, 'hold'], [d, 1, 'out']) : k([a, 0.86], [b, 1, 'out'], [0.99, 1]) }, ...kids);
    return [phone({ x: 100, y: 30 }, C.cream, pane(0.3, 0.37, 0.87, 0.97, true, photo(168, 110, C.yellow, C.orange, C.pink, { x: -84, y: -140 }), words(-84, -8, [160, 130, 146, 90], C.navy, 24)), pane(0.37, 0.47, 0.8, 0.87, false, ...rep(4, i => rect(i % 2 ? 4 : -84, i < 2 ? -140 : -36, 80, 92, [C.pink, C.teal, C.yellow, C.navy3][i], { rx: 12 }))), rect(0, 292, 200, 48, C.navy), circ(10, t => (t > 0.33 && t < 0.84 ? C.navy3 : C.yellow), { x: 60, y: 316 }), circ(10, t => (t > 0.33 && t < 0.84 ? C.yellow : C.navy3), { x: 140, y: 316 }))];
  }),

  loop('glassmorphism', 5, C.navy, 0.2, () => {
    const blobs = () => [[C.pink, 62, 0], [C.yellow, 52, 0.33], [C.teal, 58, 0.66]].map(([c, r, p]) => circ(r as number, c as string, { x: t => 200 + Math.sin((t + (p as number)) * TAU) * 106, y: t => 200 + Math.cos((t + (p as number)) * TAU) * 96 })), glass = window_(74, 116, 252, 168, 26);
    return [...blobs(), g({ clip: glass }, g({ blur: 17 }, rect(-60, -60, 520, 520, C.navy), ...blobs()), rect(60, 100, 290, 200, C.white, { o: 0.24 })), box(252, 168, 'none', { x: 200, y: 200, rx: 26, stroke: C.white, 'stroke-width': 3, o: 0.8 }), circ(20, C.white, { x: 116, y: 160 }), words(150, 150, [120, 80], C.white, 18, 9), words(98, 212, [200, 160], C.white, 24, 10)];
  }),

  loop('haptic', 2.4, C.pink, 0.24, () => {
    const hits = [0.2, 0.62], buzz = (t: number) => hits.reduce((s, a) => s + (t > a && t < a + 0.12 ? Math.sin(t * 420) * 5 * (1 - (t - a) / 0.12) : 0), 0), press = (t: number) => (hits.some(a => t > a - 0.05 && t < a + 0.05) ? 1 : 0);
    return [...[-1, 1].flatMap(s => [0, 1, 2].map(i => line(`M0 -${34 + i * 16}Q${s * 16} -${17 + i * 8} 0 0T0 ${34 + i * 16}`, C.navy, 8, { x: 200 + s * (142 + i * 20), y: 200, o: t => (hits.some(a => t > a + i * 0.02 && t < a + 0.12 + i * 0.02) ? 1 : 0) }))), g({ x: buzz }, phone({ x: 100, y: 30 }, C.navy2, circ(t => 52 - press(t) * 6, C.yellow, { x: 100, y: 176 }), path(HEART, C.pink, { x: 100, y: 180, s: t => 0.8 - press(t) * 0.1 }), ...hits.map(a => circ(k([a, 50], [a + 0.2, 110, 'out']), 'none', { x: 100, y: 176, stroke: C.yellow, 'stroke-width': 5, o: k([a - 0.001, 0], [a, 1], [a + 0.2, 0]) })))), finger(218, 224, t => press(t), { o: 1 })];
  }),

  loop('horizontalscroll', 5, C.sky, 0.45, () => {
    const down = k([0.05, 0], [0.22, 1, 'lin'], [0.72, 1], [0.86, 2, 'lin'], [0.99, 2], [1, 0, 'hold']), across = k([0.24, 0], [0.7, 1, 'lin'], [0.99, 1], [1, 0, 'hold']);
    const hero = (c: string, y: number) => g({ y }, rect(0, 0, 260, 250, c), words(30, 80, [160, 110], C.navy, 30, 16));
    return [browser(260, 250, { x: 40, y: 88 }, C.cream, g({ y: t => -250 * down(t) }, hero(C.yellow, 0), hero(C.yellow, 500), g({ y: 250, x: t => -520 * across(t) }, ...[C.pink, C.teal, C.navy3].map((c, i) => g({ x: i * 260 }, rect(0, 0, 261, 250, c), star(5 + i * 2, 66, 32, C.cream, { x: 130, y: 122 })))))), box(54, 92, C.navy, { x: 350, y: 212, rx: 27 }), box(8, 20, C.yellow, { x: 350, rx: 4, y: t => 190 + (((t * 9) % 1) * 24) * (t > 0.05 && t < 0.86 ? 1 : 0) })];
  }),

  loop('hovereffect', 3.6, C.cream, 0.4, () => {
    const x = k([0, 330], [0.24, 224], [0.62, 230], [0.86, 330]), y = k([0, 350], [0.24, 214], [0.62, 210], [0.86, 350]), hv = k([0.2, 0], [0.3, 1, 'back'], [0.66, 1], [0.76, 0]);
    return [box(210, 90, C.navy, { x: 200, y: t => 208 + hv(t) * 16, rx: 45, o: t => 0.18 + hv(t) * 0.1, s: t => 1 + hv(t) * 0.04 }), g({ x: 200, y: t => 200 - hv(t) * 12, s: t => 1 + hv(t) * 0.08 }, box(210, 90, t => mix(C.navy, C.pink, hv(t)), { rx: 45 }), text('Hover', 46, C.cream, { y: 16 })), pointer({ x, y })];
  }),

  loop('spinner', 1.4, C.navy, 0.2, () => rep(10, i => circ(17, C.yellow, { x: 200 + Math.sin((i / 10) * TAU) * 88, y: 200 - Math.cos((i / 10) * TAU) * 88, s: t => { const u = (((t - i / 10) % 1) + 1) % 1; return 0.35 + 0.75 * (1 - u) ** 1.4; }, o: t => { const u = (((t - i / 10) % 1) + 1) % 1; return 0.25 + 0.75 * (1 - u); } }))),

  loop('lottie', 3.4, C.teal, 0.42, () => {
    // Shapes and keyframes on the left become a tiny file, and the file plays on any screen.
    const go = k([0.28, 0], [0.5, 1]), bell: Kid[] = [path('M-34 26Q-26 14 -26 -8A26 26 0 0 1 26 -8Q26 14 34 26Z', C.yellow, { stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' }), circ(9, C.navy, { y: 34 })], ring: Fn = t => Math.sin(t * TAU * 5) * 16;
    return [rect(24, 60, 150, 150, C.navy, { rx: 14 }), g({ x: 99, y: 126, r: ring }, ...bell), rect(24, 222, 150, 104, C.navy, { rx: 14 }), ...rep(3, r => g({ y: 246 + r * 28 }, rect(36, -3, 126, 6, C.navy3, { rx: 3 }), ...rep(3, i => box(12, 12, C.yellow, { x: 48 + i * 38 + r * 10, r: 45 })))), line('M0 -44V44', C.pink, 4, { x: t => 40 + ((t * 2) % 1) * 118, y: 274 }), g({ x: t => lerp(186, 236, go(t)), y: 200, o: k([0.26, 0], [0.32, 1], [0.48, 1], [0.54, 0]) }, path('M-20 -26H8L22 -12V26H-20Z', C.cream), text('{}', 26, C.pink, { y: 12 })),
      g({ x: 236, y: 76 }, box(142, 250, C.navy, { x: 71, y: 125, rx: 24 }), box(122, 230, C.cream, { x: 71, y: 125, rx: 15 }), g({ x: 71, y: 112, s: k([0.48, 0], [0.58, 1.35, 'back'], [0.92, 1.35], [0.98, 0]) }, g({ r: ring }, ...bell)))];
  }),

  loop('microinteraction', 3, C.sky, 0.42, () => {
    const a = 0.3, liked = on(a, 0.9), s = k([a - 0.08, 1], [a, 0.76], [a + 0.07, 1.3, 'out'], [a + 0.14, 0.94], [a + 0.2, 1]);
    return [card(300, 96, C.cream, { x: 200, y: 200 }), words(76, 182, [120, 84], C.navy, 24, 12), g({ x: 290, y: 200 }, ...rep(8, i => circ(6, i % 2 ? C.yellow : C.teal, { x: t => Math.sin(i * 0.785) * lerp(24, 58, k([a, 0], [a + 0.18, 1, 'out'])(t)), y: t => -Math.cos(i * 0.785) * lerp(24, 58, k([a, 0], [a + 0.18, 1, 'out'])(t)), s: k([a, 0], [a + 0.03, 1.2], [a + 0.2, 0]) })), path(HEART, t => (liked(t) ? C.pink : C.cream2), { s: t => s(t) * 0.72, y: 6 })), pointer({ x: k([0, 340], [0.2, 288], [0.42, 288], [0.66, 350]), y: k([0, 360], [0.2, 212], [0.42, 212], [0.66, 370]) })];
  }),

  loop('modalentrance', 3.6, C.sky, 0.4, () => {
    const u = k([0.18, 0], [0.32, 1, 'back'], [0.76, 1], [0.86, 0, 'in']);
    return [browser(340, 300, { x: 30, y: 66 }, C.cream, photo(150, 96, C.yellow, C.orange, C.pink, { x: 16, y: 18 }), photo(150, 96, C.sky, C.teal, C.yellow, { x: 178, y: 18 }), words(18, 134, [290, 250, 300, 180, 270, 210], C.navy3, 26, 11), rect(0, 0, 340, 300, C.navy, { o: t => clamp(u(t)) * 0.62 }), g({ x: 170, y: t => 150 + (1 - u(t)) * 46, s: t => 0.7 + u(t) * 0.3, o: t => clamp(u(t) * 2) }, box(220, 170, C.white, { rx: 22 }), circ(24, C.pink, { y: -42 }), words(-70, 0, [140, 100], C.navy, 22, 10), box(90, 30, C.yellow, { y: 58, rx: 15 })))];
  }),

  loop('morphicon', 3, C.yellow, 0.4, () => {
    const u = k([0.14, 0], [0.32, 1], [0.6, 1], [0.8, 0]), L = (a: number, b: number) => (t: number) => lerp(a, b, u(t)).toFixed(1);
    return [circ(130, C.navy, { x: 200, y: 200 }), g({ x: 200, y: 200, r: t => u(t) * 90 }, path(t => `M${L(-46, -56)(t)} ${L(-66, -56)(t)}L${L(14, 56)(t)} ${L(-32, -56)(t)}V${L(32, -14)(t)}L${L(-46, -56)(t)} ${L(66, -14)(t)}Z`, C.cream, { 'stroke-linejoin': 'round', stroke: C.cream, 'stroke-width': 8 }), path(t => `M${L(12, -56)(t)} ${L(-32, 14)(t)}L${L(68, 56)(t)} ${L(0, 14)(t)}V${L(0, 56)(t)}L${L(12, -56)(t)} ${L(32, 56)(t)}Z`, C.cream, { 'stroke-linejoin': 'round', stroke: C.cream, 'stroke-width': 8 }))];
  }),

  loop('numberticker', 3.6, C.navy, 0.3, () => {
    const roll = (d: number, to: number) => k([0.08 + d, 0], [0.42 + d, to, 'out'], [0.86, to], [0.98, 0]);
    return [box(310, 150, C.navy2, { x: 200, y: 200, rx: 26 }), g({ clip: window_(50, 136, 300, 128) }, ...[[4, 0], [8, 0.06], [2, 0.12]].map(([to, d], i) => g({ x: 112 + i * 88, y: 240 }, g({ y: t => roll(d, to)(t) * 130 }, ...rep(11, n => text(String(n), 112, C.yellow, { y: -n * 130 })))))), path('M-16 10L0 -12L16 10Z', C.teal, { x: 200, y: 310, s: k([0.5, 0], [0.58, 1.6, 'back'], [0.86, 1.6], [0.94, 0]) })];
  }),

  loop('pagetransition', 4, C.yellow, 0.3, () => {
    // Bars sweep up over the old page and carry on to uncover the new one.
    const sweep = (d: number, a: number): Fn => k([a + d, 1.05], [a + d + 0.13, 0, 'io'], [a + d + 0.17, 0], [a + d + 0.3, -1.05, 'io']);
    const page = (c: string, s: string, n: number) => g({}, rect(0, 0, 340, 300, c), words(26, 34, [190, 130], C.navy, 32, 18), star(n, 62, 30, s, { x: 236, y: 206 })), two = (t: number) => (t > 0.25 && t < 0.75 ? 1 : 0);
    return [browser(340, 300, { x: 30, y: 66 }, C.cream, g({ o: t => 1 - two(t) }, page(C.sky, C.pink, 5)), g({ o: two }, page(C.pink, C.yellow, 9)), ...[0.08, 0.58].flatMap(a => rep(4, i => rect(i * 85, 0, 86, 304, C.navy, { y: t => sweep(i * 0.018, a)(t) * 304 }))))];
  }),

  loop('pageflip', 4, C.teal, 0.3, () => {
    const u = k([0.14, 0], [0.42, 1], [0.99, 1], [1, 0, 'hold']), v = k([0.56, 0], [0.84, 1], [0.99, 1], [1, 0, 'hold']);
    const leaf = (f: Fn, front: string, back: string) => path(t => { const a = f(t) * Math.PI, w = Math.cos(a) * 150, l = Math.sin(a) * 40; return `M200 90L${(200 + w).toFixed(1)} ${(90 - l).toFixed(1)}V${(310 - l * 0.4).toFixed(1)}L200 310Z`; }, t => (f(t) < 0.5 ? mix(front, C.navy, Math.sin(f(t) * Math.PI) * 0.3) : mix(back, C.navy, Math.sin(f(t) * Math.PI) * 0.3)), { stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    const face = (c: string, x: number) => rect(x, 90, 150, 220, c, { stroke: C.navy, 'stroke-width': 5 }), mark = (n: number, c: string, x: number, o: Fn) => g({ o }, star(n, 48, 22, c, { x, y: 180 }), words(x - 44, 250, [88, 60], C.navy, 20, 8));
    return [box(330, 244, C.navy, { x: 200, y: 204, rx: 12 }), face(C.cream, 50), face(C.cream, 200), mark(5, C.pink, 125, t => (u(t) < 0.5 ? 1 : 0)), mark(5, C.pink, 275, t => (v(t) > 0.02 ? 1 : 0)), mark(8, C.orange, 275, t => (u(t) > 0.02 && v(t) <= 0.02 ? 1 : 0)), mark(6, C.teal, 125, t => (u(t) > 0.98 && v(t) < 0.5 ? 1 : 0)), g({ o: t => (u(t) > 0 && u(t) < 1 ? 1 : 0) }, leaf(u, C.cream, C.cream2)), g({ o: t => (v(t) > 0 && v(t) < 1 ? 1 : 0) }, leaf(v, C.cream, C.cream2))];
  }),

  loop('pathanim', 4, C.sky, 0.45, () => {
    const p = trace(curve(160, u => [40 + u * 320 + Math.sin(u * TAU * 2) * 40, 300 - u * 190 + Math.sin(u * TAU * 1.5 + 0.4) * 74])), u = k([0.05, 0], [0.8, 1, 'sine'], [0.94, 1], [0.95, 0, 'hold']);
    const dir = (t: number) => { const a = p.at(u(t) - 0.01), b = p.at(u(t) + 0.01); return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; };
    return [dashed(p.d, C.white, 6, '2 15'), drawn(p, u, C.pink, 8, { o: k([0.86, 1], [0.94, 0], [0.96, 1]) }), ...[p.at(0), p.at(1)].map(([x, y]) => circ(13, C.navy, { x, y })), g({ x: t => p.at(u(t))[0], y: t => p.at(u(t))[1], r: dir, o: k([0, 1], [0.86, 1], [0.93, 0], [0.96, 0], [1, 1]) }, path('M44 0L-36 -34L-18 0L-36 34Z', C.navy), path('M44 0L-18 0L-36 34Z', C.navy2))];
  }),

  loop('presstate', 2.4, C.yellow, 0.36, () => { const d = k([0.22, 0], [0.28, 1, 'out'], [0.46, 1], [0.54, 0, 'back']); return [box(240, 100, C.navy, { x: 200, y: 222, rx: 34 }), g({ x: 200, y: t => 196 + d(t) * 23, s: t => 1 - d(t) * 0.03 }, box(240, 100, t => mix(C.pink, C.pink2, d(t)), { rx: 34 }), text('Press', 56, C.cream, { y: 18 })), finger(270, t => 262 - d(t) * 14, d, { o: k([0.06, 0], [0.14, 1], [0.6, 1], [0.7, 0]) })]; }),

  loop('progressbar', 4, C.navy, 0.45, () => { const u = k([0.05, 0], [0.22, 0.28], [0.32, 0.34], [0.5, 0.72], [0.62, 0.76], [0.76, 1], [0.92, 1], [0.99, 0]); return [box(312, 56, C.navy2, { x: 200, y: 220, rx: 28 }), g({ clip: window_(52, 200, 296, 40, 20) }, rect(52, 200, t => Math.max(0.1, 296 * u(t)), 40, t => (u(t) > 0.995 ? C.teal : C.yellow), { rx: 20 })), g({ x: t => 52 + 296 * u(t), y: 184 }, g({ s: k([0.74, 1], [0.8, 1.3, 'back'], [0.9, 1.3], [0.96, 1]) }, buddy(C.pink, { s: 0.62, x: -8, r: t => Math.sin(t * TAU * 8) * 4 })))]; }),

  loop('reducedmotion', 5, C.sky, 0.6, () => {
    const calm = on(0.5, 1.01), sw = k([0.44, 0], [0.5, 1], [0.94, 1], [1, 0]), wild = (t: number) => ((t * 4) % 1);
    return [rect(0, 0, 400, 400, C.sky), g({ clip: window_(40, 40, 320, 220, 22) }, rect(40, 40, 320, 220, C.navy), g({ o: t => 1 - calm(t) }, g({ x: t => 40 + wild(t) * 320, y: t => 150 - Math.sin(wild(t) * Math.PI * 2) * 60, r: t => wild(t) * 720, s: t => 0.6 + Math.sin(wild(t) * Math.PI) * 1.1 }, star(5, 60, 27, C.yellow))), g({ o: calm }, star(5, 74, 34, C.yellow, { x: 200, y: 154, o: k([0.54, 0], [0.66, 1, 'lin'], [0.84, 1], [0.94, 0, 'lin']) }))),
      box(120, 60, t => mix(C.cream, C.teal, sw(t)), { x: 280, y: 318, rx: 30 }), circ(24, C.white, { x: t => 250 + sw(t) * 60, y: 318, stroke: C.navy, 'stroke-width': 4 }), words(60, 302, [140, 96], C.navy, 24, 12)];
  }),

  loop('revealonscroll', 5, C.teal, 0.3, () => {
    const sc = k([0.04, 0], [0.86, 450, 'lin'], [0.98, 0]);
    return [phone({ x: 100, y: 30 }, C.cream, g({ y: t => -sc(t) }, rect(0, 0, 200, 180, C.yellow), words(20, 60, [150, 110], C.navy, 28, 16), ...rep(4, i => { const y = 200 + i * 146, u = (t: number) => clamp((sc(t) - (y - 300)) / 60), left = i % 2; return g({ x: t => (1 - u(t)) * (left ? 70 : -70), y, o: u }, photo(168, 90, [C.pink, C.sky, C.orange, C.navy3][i], [C.navy2, C.teal, C.yellow, C.pink][i], C.cream, { x: 16 }), words(16, 104, [130, 90])); }))), box(8, 60, C.navy, { x: 340, rx: 4, y: t => 110 + sc(t) * 0.4 }), dashed('M340 80V330', C.navy, 3)];
  }),

  loop('ripple', 2.6, C.cream, 0.34, () => { const a = 0.22; return [g({ clip: window_(50, 130, 300, 140, 30) }, rect(50, 130, 300, 140, C.pink), circ(k([a, 0], [a + 0.34, 310, 'out']), C.white, { x: 250, y: 218, o: k([a, 0.6], [a + 0.2, 0.5], [a + 0.46, 0]) })), text('Tap', 68, C.navy, { x: 170, y: 224 }), finger(250, 218, k([a - 0.08, 0], [a, 1], [a + 0.08, 0]), { o: k([0.06, 0], [0.12, 1], [a + 0.08, 1], [a + 0.16, 0]) })]; }),

  loop('rive', 5, C.navy, 0.3, () => {
    // One character, three states, and the wires that say what leads to what.
    const st = (t: number) => (t < 0.34 ? 0 : t < 0.67 ? 1 : 2), names = ['idle', 'look', 'yay'], hop = (t: number) => (st(t) === 2 ? Math.abs(Math.sin((t - 0.67) * 3 * TAU * 1.5)) * 50 : 0);
    return [rect(110, 236, 180, 9, C.navy2, { rx: 4 }), g({ x: 200, y: t => 236 - hop(t) }, buddy(t => [C.yellow, C.sky, C.pink][st(t)], { s: 1.55, sy: t => 1 + Math.sin(t * TAU * 5) * 0.025 }, { look: t => (st(t) === 1 ? Math.sin((t - 0.34) * TAU * 3) * 16 : 0) }), ...[-1, 1].map(s => line('M0 0L' + s * 34 + ' -36', C.pink, 15, { x: s * 58, y: -86, o: t => (st(t) === 2 ? 1 : 0) }))), line('M112 324H148M242 324H278', C.navy3, 6), path('M148 314L162 324L148 334ZM278 314L292 324L278 334Z', C.navy3), ...names.map((s, i) => g({ x: 66 + i * 132, y: 324, s: t => (st(t) === i ? 1.1 : 1) }, box(94, 52, t => (st(t) === i ? C.yellow : C.navy2), { rx: 14 }), g({ o: t => (st(t) === i ? 1 : 0) }, text(s, 27, C.navy, { y: 9 })), g({ o: t => (st(t) === i ? 0 : 1) }, text(s, 27, C.navy3, { y: 9 }))))];
  }),

  loop('rubberband', 3.4, C.pink, 0.3, () => {
    const p = k([0.06, 0], [0.4, 76, 'out'], [0.44, 76], [0.52, -14, 'out'], [0.59, 6], [0.66, 0]), f = k([0.06, 0], [0.4, 172, 'sine']);
    return [phone({ x: 100, y: 30 }, C.navy2, g({ y: p }, rect(0, 0, 200, 460, C.cream, { rx: 14 }), ...rep(7, i => g({ y: t => 14 + i * (56 + p(t) * 0.13) }, circ(16, [C.yellow, C.teal, C.pink][i % 3], { x: 30, y: 22 }), words(58, 12, [104, 70], C.navy, 18, 8)))), line(t => `M20 6Q100 ${(6 + p(t) * 1.2).toFixed(1)} 180 6`, C.yellow, 6)), finger(226, t => 108 + f(t), () => 1, { o: k([0.02, 0], [0.06, 1], [0.43, 1], [0.48, 0]) })];
  }),

  loop('scrolllinked', 5, C.navy, 0.3, () => {
    // The wheel only turns while the page moves, and turns back when it goes back.
    const s = k([0.05, 0], [0.3, 0.55], [0.42, 0.55], [0.52, 0.3], [0.6, 0.3], [0.8, 1], [0.86, 1], [0.99, 0]);
    return [circ(118, C.cream, { x: 168, y: 200 }), g({ x: 168, y: 200, r: t => s(t) * 540 }, ...rep(6, i => path('M0 0L-32 -96A101 101 0 0 1 32 -96Z', i % 2 ? C.pink : C.yellow, { r: i * 60 })), circ(26, C.navy), circ(10, C.cream)), circ(118, 'none', { x: 168, y: 200, stroke: C.navy2, 'stroke-width': 14 }), box(26, 300, C.navy2, { x: 350, y: 200, rx: 13 }), box(26, 84, C.yellow, { x: 350, y: t => 92 + s(t) * 216, rx: 13 }), line('M-6 -10L0 -17L6 -10M-6 10L0 17L6 10', C.navy, 5, { x: 350, y: t => 92 + s(t) * 216 })];
  }),

  loop('sharedaxis', 4.4, C.sky, 0.2, () => {
    const u = k([0.18, 0], [0.32, 1], [0.48, 1], [0.62, 2], [0.8, 2], [0.96, 0]), step = (i: number, c: string, n: number) => g({ x: t => 100 + (i - u(t)) * 90, o: t => clamp(1 - Math.abs(i - u(t)) * 1.8) }, circ(60, c, { y: 122 }), text(String(n), 74, C.navy, { y: 148 }), words(-60, 214, [120, 84], C.navy, 22, 10));
    return [phone({ x: 100, y: 30 }, C.cream, step(0, C.yellow, 1), step(1, C.pink, 2), step(2, C.teal, 3), ...rep(3, i => box(16, 16, C.navy3, { x: 76 + i * 24, y: 298, rx: 8, o: 0.4 })), box(20, 16, C.navy, { x: t => 76 + u(t) * 24, y: 298, rx: 8 }))];
  }),

  loop('sharedelement', 4, C.pink, 0.3, () => {
    const u = k([0.18, 0], [0.4, 1], [0.7, 1], [0.92, 0]), L = (a: number, b: number): Fn => t => lerp(a, b, u(t));
    return [phone({ x: 100, y: 30 }, C.cream, g({ o: t => clamp(1 - u(t) * 2.2) }, ...rep(4, i => g({ y: 18 + i * 78 }, i === 2 ? null : photo(62, 62, [C.sky, C.pink, C.sky, C.navy3][i], [C.teal, C.navy2, C.teal, C.orange][i], C.yellow, { x: 14 }), words(90, 16, [92, 60], C.navy, 20, 9)))), g({ o: t => clamp(u(t) * 2.4 - 1.4) }, words(18, 196, [164, 140, 156, 100], C.navy, 26, 11)), g({ x: L(14, 0), y: L(174, 0), s: L(62 / 200, 1) }, photo(200, 172, C.yellow, C.orange, C.pink))), finger(150, 236, k([0.08, 0], [0.14, 1], [0.18, 0]), { o: k([0.04, 0], [0.08, 1], [0.18, 1], [0.24, 0]) })];
  }),

  loop('spring', 3, C.cream, 0.2, () => {
    const x = spring(t => (t < 0.5 ? 292 : 156), 3, 240, 7);
    return [rect(0, 0, 40, 400, C.navy), rect(0, 262, 400, 138, C.yellow), line(t => 'M40 214' + rep(13, i => `L${(56 + (i / 12) * (x(t) - 116)).toFixed(1)} ${i % 2 ? 186 : 242}`).join('') + `L${(x(t) - 44).toFixed(1)} 214`, C.navy2, 9), g({ x, y: 262 }, buddy(C.pink, { s: 1.05 }, { look: 0 })), path('M0 0L-11 20H11Z', C.navy, { x: t => (t < 0.5 ? 292 : 156), y: 286 })];
  }),

  loop('stickyscroll', 5, C.yellow, 0.4, () => {
    const s = k([0.04, 0], [0.88, 440, 'lin'], [0.99, 0]), pin = (t: number) => Math.min(Math.max(120 - s(t), 0), 0) + Math.max(120 - s(t), 0) - Math.max(0, s(t) - 410);
    return [phone({ x: 100, y: 30 }, C.cream, g({ y: t => -s(t) }, photo(200, 120, C.sky, C.teal, C.pink), ...rep(8, i => words(18, 196 + i * 78, [160, 120, 140], i > 4 ? C.navy : C.navy3, 20, 9)), rect(0, 456, 200, 500, C.sky)), g({ y: pin }, rect(0, 0, 200, 52, C.pink), rect(18, 20, 90, 12, C.cream, { rx: 6 }), g({ x: 172, y: 26, s: t => (pin(t) === 0 ? 1.25 : 0.9) }, circ(10, C.yellow), line('M0 9V22', C.navy, 4))))];
  }),

  loop('swipe', 3.4, C.teal, 0.36, () => {
    const x = k([0.12, 0], [0.34, 120, 'sine'], [0.44, 420, 'in'], [1, 420]), up = k([0.4, 0], [0.56, 1, 'back']), face = (c: string, d: string, p: Props) => card(210, 270, c, p, path(d, C.navy, { y: -20, s: 1.7 }), words(-70, 74, [140, 90], C.navy, 24, 11));
    return [face(C.pink, HEART, { x: 200, y: t => 214 - up(t) * 14, s: t => 0.9 + up(t) * 0.1 }), face(C.yellow, 'M0 -34L9 -11L34 -10L14 5L21 29L0 15L-21 29L-14 5L-34 -10L-9 -11Z', { x: t => 200 + x(t), y: t => 200 + x(t) * 0.08, r: t => x(t) * 0.09, o: t => (t < 0.96 ? 1 : 1) }), g({ o: k([0.88, 0], [0.96, 1], [1, 1]) }, face(C.yellow, 'M0 -34L9 -11L34 -10L14 5L21 29L0 15L-21 29L-14 5L-34 -10L-9 -11Z', { x: 200, y: 200 })), finger(t => 210 + Math.min(x(t), 170), 300, () => 1, { o: k([0.06, 0], [0.12, 1], [0.38, 1], [0.44, 0]) })];
  }),

  loop('tilthover', 4, C.navy, 0.12, () => {
    const mx = (t: number) => Math.sin(t * TAU), my = (t: number) => Math.cos(t * TAU) * 0.8, W = 106, H = 140;
    const pt = (x: number, y: number) => (t: number) => { const z = 1 + (x * mx(t) + y * my(t)) * -0.13; return `${(200 + x * W * z).toFixed(1)} ${(200 + y * H * z).toFixed(1)}`; }, quad = (m: number, dx = 0, dy = 0) => (t: number) => { const f = (x: number, y: number) => pt(x * m + dx * mx(t), y * m + dy * my(t))(t); return `M${f(-1, -1)}L${f(1, -1)}L${f(1, 1)}L${f(-1, 1)}Z`; };
    return [path(quad(1.06), C.white, { stroke: C.white, 'stroke-width': 14, 'stroke-linejoin': 'round' }), path(quad(0.94), C.pink), g({ clip: path(quad(0.94), '#fff') }, ...rep(3, i => rect(-40, -400, 34 - i * 8, 900, [C.yellow, C.teal, C.white][i], { r: 24, o: 0.42, x: t => 210 + mx(t) * 170 + i * 44 }))), star(5, 62, 28, C.yellow, { x: t => 200 + mx(t) * 17, y: t => 176 + my(t) * 17, stroke: C.navy, 'stroke-width': 7, 'stroke-linejoin': 'round' }), g({ x: t => 200 + mx(t) * 8, y: t => 288 + my(t) * 8 }, words(-54, 0, [108], C.navy, 20, 14)), pointer({ x: t => 200 + mx(t) * 112, y: t => 200 + my(t) * 124 })];
  }),

  loop('toast', 3.8, C.sky, 0.4, () => { const y = k([0.1, 420], [0.22, 262, 'back'], [0.76, 262], [0.86, 420, 'in']); return [phone({ x: 100, y: 30 }, C.cream, photo(168, 100, C.yellow, C.orange, C.pink, { x: 16, y: 18 }), words(16, 138, [160, 130, 150, 90], C.navy3, 24, 10)), g({ x: 200, y: t => y(t) + 56 }, box(270, 68, C.navy, { rx: 20 }), circ(18, C.teal, { x: -100 }), tick(C.cream, 5, { x: -100, s: 0.5 }), words(-66, -14, [150, 100], C.cream, 20, 9), g({ clip: window_(-135, -34, 270, 68, 20) }, rect(-135, 27, 270, 7, C.yellow, { sx: k([0.22, 1], [0.76, 0, 'lin']) })))]; }),

  loop('magicmove', 4.4, C.orange, 0.12, () => {
    // Same three objects on two slides. The software works out everything in between.
    const u = k([0.24, 0], [0.44, 1], [0.72, 1], [0.92, 0]), L = (a: number, b: number): Fn => t => lerp(a, b, u(t));
    return [box(350, 234, C.navy, { x: 200, y: 168, rx: 16 }), g({ clip: window_(33, 59, 334, 218, 8) }, rect(33, 59, 334, 218, C.cream), circ(L(26, 82), C.pink, { x: L(80, 274), y: L(110, 176) }), box(70, 70, C.teal, { x: L(200, 86), y: L(180, 226), r: L(0, 90), s: L(1.3, 0.7), rx: 10 }), poly([[0, -40], [40, 32], [-40, 32]], C.yellow, { x: L(312, 92), y: L(190, 118), r: L(0, 360), s: L(0.8, 1.15) })), ...[0, 1].map(i => g({ x: 144 + i * 112, y: 334 }, box(94, 62, t => ((u(t) > 0.5 ? 1 : 0) === i ? C.yellow : C.navy), { rx: 10 }), box(82, 50, C.cream, { rx: 6 }), circ(i ? 15 : 6, C.pink, { x: i ? 16 : -28, y: i ? 0 : -12 }), box(i ? 9 : 16, i ? 9 : 16, C.teal, { x: i ? -28 : 0, y: i ? 12 : 4 }), poly([[0, -8], [8, 6], [-8, 6]], C.yellow, { x: i ? -26 : 27, y: i ? -8 : 6 })))];
  }),

  loop('scrollytelling', 6, C.cream, 0.42, () => {
    const s = k([0.04, 0], [0.9, 3, 'lin'], [0.99, 0]), st = (t: number) => clamp(s(t) - 0.2, 0, 2.4), ht = [[40, 60, 34, 80], [70, 40, 96, 60], [100, 150, 128, 176]], bar = (i: number, t: number) => { const q = clamp(st(t), 0, 2), a = Math.floor(Math.min(q, 1.999)), f = q - a, e = clamp((f - 0.3) / 0.5); return lerp(ht[a][i], ht[a + 1][i], e * e * (3 - 2 * e)); };
    return [rect(0, 0, 220, 400, C.navy), ...rep(4, i => rect(32 + i * 42, 0, 30, t => bar(i, t), [C.yellow, C.pink, C.teal, C.orange][i], { y: t => 290 - bar(i, t), rx: 6 })), rect(24, 292, 176, 6, C.cream, { rx: 3 }), g({ y: t => -s(t) * 300 }, ...rep(4, i => g({ y: 130 + i * 300 }, box(140, 140, t => (Math.abs(s(t) - i) < 0.5 ? C.yellow : C.cream2), { x: 308, y: 70, rx: 18 }), text(String(i + 1), 50, C.navy, { x: 268, y: 54 }), words(254, 76, [108, 88, 60], C.navy, 18, 8)))), box(7, 80, C.navy3, { x: 391, y: t => 60 + s(t) * 92, rx: 3.5 })];
  }),

  loop('scrollsnap', 4.2, C.yellow, 0.3, () => {
    // Let go halfway and it still lands dead on a card.
    const s = k([0.06, 0], [0.2, 0.62, 'sine'], [0.24, 0.62], [0.34, 1, 'out'], [0.5, 1], [0.62, 1.38, 'sine'], [0.66, 1.38], [0.76, 1, 'out'], [0.84, 1], [0.97, 0]);
    return [phone({ x: 100, y: 30 }, C.navy, g({ y: t => -s(t) * 300 }, ...rep(3, i => g({ y: 26 + i * 300 }, box(172, 280, [C.pink, C.teal, C.orange][i], { x: 100, y: 144, rx: 20 }), text(String(i + 1), 110, C.cream, { x: 100, y: 184 }))))), ...[-1, 1].map(q => path('M0 0L18 -12V12Z', C.navy, { x: 200 + q * -128, y: 200, sx: q, s: t => (Math.abs(s(t) - Math.round(s(t))) < 0.02 ? 1.5 : 0.8) })), finger(256, t => 280 - (t < 0.4 ? clamp((t - 0.06) / 0.14) * 120 : clamp((t - 0.5) / 0.12) * 74), () => 1, { o: k([0.03, 0], [0.06, 1], [0.21, 1], [0.24, 0], [0.47, 0], [0.5, 1], [0.63, 1], [0.66, 0]) })];
  }),

  loop('smoothscroll', 5, C.navy, 0.3, () => {
    const stepy: Fn = t => { const u = clamp((t - 0.06) / 0.62) * 8; return t > 0.92 ? 0 : Math.floor(u) * 52; }, glide = k([0.06, 0], [0.8, 416, 'sine'], [0.9199, 416], [0.92, 0, 'hold']);
    const view = (x: number, s: Fn, c: string) => g({ x, y: 52 }, box(168, 306, c, { x: 80, y: 148, rx: 20 }), g({ clip: window_(4, 4, 152, 288, 12) }, rect(0, 0, 160, 300, C.cream), g({ y: t => -s(t), s: 0.8 }, ...article(8)), rect(0, 0, 160, 300, C.cream, { o: k([0.86, 0], [0.92, 1], [1, 0]) })));
    return [view(28, stepy, C.navy3), view(212, glide, C.yellow)];
  }),

  loop('momentumscroll', 4, C.orange, 0.3, () => {
    const n = 12, s = k([0.08, 0], [0.16, 90, 'in'], [0.88, 62 * n, 'expo'], [1, 62 * n]), v = (t: number) => clamp((s(Math.min(1, t + 0.01)) - s(Math.max(0, t - 0.01))) / 90, 0, 1);
    return [phone({ x: 100, y: 30 }, C.cream, g({ y: t => -s(t) }, ...rep(n + 7, i => g({ y: i * 62 }, circ(19, [C.pink, C.teal, C.yellow][i % 3], { x: 34, y: 31 }), words(66, 18, [100, 66], C.navy, 18, 9))))), finger(230, k([0.02, 290], [0.08, 290], [0.18, 130, 'in']), () => 1, { o: k([0.02, 0], [0.06, 1], [0.16, 1], [0.2, 0]) }), box(18, 130, C.navy, { x: 356, y: 200, rx: 9 }), g({ x: 356, y: 265 }, rect(-9, -130, 18, 130, C.yellow, { sy: v, y: 0 }))];
  }),

  loop('carousel', 4.8, C.teal, 0.2, () => {
    const s = k([0.12, 0], [0.24, 1], [0.38, 1], [0.5, 2], [0.64, 2], [0.76, 3], [0.99, 3], [1, 0, 'hold']);
    return [g({ x: t => -s(t) * 250 }, ...rep(6, i => { const q = (i + 2) % 3; return g({ x: 200 + (i - 1) * 250, y: 180, s: t => 1 - Math.min(1, Math.abs(i - 1 - s(t))) * 0.13 }, box(226, 226, [C.yellow, C.pink, C.navy][q], { rx: 28 }), star([5, 8, 6][q], 72, 34, [C.pink, C.yellow, C.teal][q])); })), ...rep(3, i => circ(8, C.navy2, { x: 172 + i * 28, y: 342, o: 0.5 })), box(26, 16, C.cream, { x: t => 172 + (s(t) > 2 ? lerp(56, 0, s(t) - 2) : s(t) * 28), y: 342, rx: 8 })];
  }),

  loop('coverflow', 5, C.navy, 0.1, () => {
    const s = k([0.08, 0], [0.2, 1], [0.32, 1], [0.44, 2], [0.56, 2], [0.68, 3], [0.8, 3], [0.92, 4], [0.9999, 4], [1, 0, 'hold']), cs = [C.yellow, C.pink, C.teal, C.orange];
    const cover = (i: number) => { const d = (t: number) => i - 4 - s(t), a = (t: number) => clamp(d(t), -1, 1), W = 74; const quad = (y0: number, y1: number) => (t: number) => { const q = a(t), x = 200 + q * 92 + clamp(d(t) - q, -4, 4) * 40, w = W * (1 - Math.abs(q) * 0.62), k1 = 1 - Math.max(0, q) * 0.0 - Math.abs(q) * (q > 0 ? 0.24 : 0), k2 = 1 - Math.abs(q) * (q < 0 ? 0.24 : 0), b = 1 - Math.abs(q) * 0.08; return `M${(x - w).toFixed(1)} ${(180 + y0 * (q > 0 ? k1 : 1) * b).toFixed(1)}L${(x + w).toFixed(1)} ${(180 + y0 * (q < 0 ? k2 : 1) * b).toFixed(1)}V${(180 + y1 * (q < 0 ? k2 : 1) * b).toFixed(1)}L${(x - w).toFixed(1)} ${(180 + y1 * (q > 0 ? k1 : 1) * b).toFixed(1)}Z`; };
      return g({ o: t => (Math.abs(d(t)) < 4.6 ? 1 : 0) }, path(quad(-84, 84), cs[i % 4], { stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' }), path(quad(88, 128), cs[i % 4], { o: 0.22 })); };
    // Paint from the outside in so the front cover is always on top.
    return [...rep(13, cover), ...rep(9, i => g({ o: t => (Math.abs(i - s(t)) < 0.5 && i < 5 ? 1 : 0) }, ...rep(4, j => cover(i + 4 + 4 - j)), cover(i + 4)))];
  }),
];
