import { loop, type Kid, type Props, type Str } from '../engine.ts';
import { clamp, k, lerp, on, osc, random, rep, TAU, type Fn } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { box, circ, curve, dashed, drawn, eyes, g, HEART, line, oval, path, person, rect, star, text, tick, trace } from '../parts.ts';
import { cuts, day } from '../scenes.ts';
import { letters, type FaceName } from '../type.ts';

const full = (c: Str, p: Props = {}) => rect(-60, -60, 520, 520, c, p);
const outline = (s: string, size: number, color: Str, width: number, p: Props = {}, tracking = 0, font: FaceName = 'brand') => g({ stroke: color, 'stroke-width': width, 'stroke-linejoin': 'round', ...p }, text(s, size, 'none', {}, tracking, font));
const wide = (s: string, size: number, tracking = 0, font: FaceName = 'brand') => letters(s, size, tracking, font).width;
const show = (a: number, b: number): Fn => k([a, 0], [a + 0.04, 1], [b - 0.04, 1], [b, 0]);
const ring = (r: number, c: Str, w: number, p: Props = {}) => circ(r, 'none', { stroke: c, 'stroke-width': w, ...p });
/** A guide line with a small label. */
const guide = (y: number, c: string, p: Props = {}) => line(`M10 ${y}H390`, c, 4, { 'stroke-dasharray': '10 10', ...p });
/** Letters one at a time, each with its own props, in any typeface. */
const each = (s: string, size: number, fill: Str, y: number, f: (i: number, x: number) => Props, tracking = 0, font: FaceName = 'brand') => { const L = letters(s, size, tracking, font); return g({ x: 200, y }, ...L.list.map((l, i) => { const x = l.x + l.w / 2 - L.width / 2; return l.ch === ' ' ? null : g({ x }, g(f(i, x), path(l.d, fill))); })); };

export default [
  loop('broadcastgfx', 5, C.teal, 0.4, () => {
    const s = (a: number, b: number, d: number): Fn => k([a, d], [a + 0.08, 0, 'expo'], [b, 0], [b + 0.06, d, 'in']), wipe: Fn = k([0.86, -700], [1, 700, 'lin']);
    return [full(C.teal), rect(-60, 300, 520, 160, C.navy2, { o: 0.3 }), g({ x: t => 200 + Math.sin(t * TAU) * 70, y: 320, s: 1.2 }, person({}, { legL: osc(0, 26, 8), legR: osc(0, 26, 8, 0.5), armL: osc(0, 30, 8, 0.5), armR: osc(0, 30, 8) }, { top: C.pink })), circ(13, C.white, { x: t => 250 + Math.sin(t * TAU) * 70, y: t => 310 - Math.abs(Math.sin(t * 40)) * 16 }),
      g({ y: s(0.04, 0.88, -90) }, rect(18, 18, 210, 44, C.navy, { rx: 6 }), rect(18, 18, 10, 44, C.pink), text('OWL', 24, C.cream, { x: 62, y: 49 }, 0, 'body'), box(34, 34, C.yellow, { x: 108, y: 40, rx: 4 }), text('2', 26, C.navy, { x: 108, y: 49, o: on(-1, 0.5) }, 0, 'body'), text('3', 26, C.navy, { x: 108, y: 49, o: on(0.5, 1.1), s: k([0.5, 1.8], [0.55, 1, 'out']) }, 0, 'body'), box(34, 34, C.cream, { x: 146, y: 40, rx: 4 }), text('1', 26, C.navy, { x: 146, y: 49 }, 0, 'body'), text('FOX', 24, C.cream, { x: 196, y: 49 }, 0, 'body')), g({ x: s(0.1, 0.88, 120) }, circ(22, C.pink, { x: 360, y: 42 }), text('8', 28, C.cream, { x: 359, y: 52 })),
      g({ x: s(0.18, 0.8, -420) }, rect(18, 330, 300, 46, C.navy, { rx: 6 }), rect(18, 330, 10, 46, C.pink), text('Pia Lark, striker', 26, C.cream, { x: 168, y: 362 }, 0, 'body')), g({ x: wipe, kx: -20 }, rect(-60, -40, 110, 480, C.yellow), rect(50, -40, 60, 480, C.pink), rect(110, -40, 130, 480, C.navy))];
  }),
  loop('typographiccollage', 3, C.cream, 0.7, () => {
    const F: FaceName[] = ['slab', 'script', 'condensed', 'brand', 'serifblack', 'mono', 'heavy'], word = 'NOISY', P: [number, number, number, string, string, number][] = [[78, 176, -9, C.yellow, C.navy, 104], [168, 150, 7, C.navy, C.cream, 100], [248, 182, -5, C.pink, C.cream, 138], [322, 150, 10, C.teal, C.navy, 88], [112, 312, 5, C.orange, C.cream, 128]];
    return [...rep(5, i => line(`M${-20 + i * 100} 420L${60 + i * 100} -20`, C.cream2, 14)), ...[...word].map((ch, i) => { const [x, y, r, bg, c, z] = P[i], a = 0.05 + i * 0.09, f = F[i === 1 ? 6 : i], w = wide(ch, z, 0, f) + 26; return g({ x, y, r: t => r + Math.sin(Math.floor(t * 8) * 2.4 + i) * 2.4, s: k([a, 0], [a + 0.05, 1.25, 'out'], [a + 0.09, 1]) }, path(`M${-w / 2} ${-z * 0.56}L${w / 2 + 5} ${-z * 0.6}L${w / 2 - 4} ${z * 0.56}L${-w / 2 - 6} ${z * 0.5}Z`, bg), text(ch, z, c, { y: z * 0.36 }, 0, f)); }), g({ x: 262, y: 316, r: -6, s: k([0.54, 0], [0.62, 1, 'back']) }, box(200, 62, C.pink2, {}), text('& loud', 46, C.yellow, { y: 16 }, 0, 'mono')), g({ x: 350, y: 246, s: k([0.62, 0], [0.7, 1, 'back']), r: osc(0, 8, 3) }, star(9, 30, 20, C.yellow), circ(8, C.navy))];
  }),
  loop('asciitype', 4, C.night, 0.3, () => {
    // A heart made of characters, lighting up by density.
    const n = 13, abc = ['.', ':', '+', '*', '#', '@'], cell = 28, inside = (x: number, y: number) => { const a = x * 1.25, b = -y * 1.25 + 0.25; return (a * a + b * b - 1) ** 3 - a * a * b ** 3; };
    return rep(n * n, q => { const i = q % n, j = Math.floor(q / n), v = inside((i - 6) / 5.2, (j - 6) / 5.4), hot = v < 0, d = hot ? clamp(2 + -v * 5, 2, 5) : 0, x = 32 + i * cell, y = 40 + j * cell; if (!hot) return (i + j) % 2 ? null : text('.', 24, C.navy3, { x, y }, 0, 'mono'); const lit = abc[Math.round(d)], b = (t: number) => 0.5 + 0.5 * Math.sin(t * TAU * 2 - (i + j) * 0.5); return g({ x, y }, text(lit, 27, C.pink, { o: t => 0.45 + b(t) * 0.55 }, 0, 'mono')); });
  }),
  loop('terminal', 5, C.night, 0.7, () => {
    const z = 25, cw = wide('0', z, 0, 'mono'), type = (s: string, y: number, a: number, step: number, c: string) => letters(s, z, 0, 'mono').list.map((l, i) => (l.ch === ' ' ? null : path(l.d, c, { x: 26 + l.x + l.w / 2, y, o: on(a + i * step, 0.96) }))), c1 = '> open vault', c2 = '> yes';
    const cur = (t: number): [number, number] => (t < 0.06 ? [0, 0] : t < 0.3 ? [Math.min(c1.length, Math.floor((t - 0.06) / 0.018) + 1), 0] : t < 0.62 ? [2, 3] : t < 0.96 ? [Math.min(5, 2 + Math.floor((t - 0.62) / 0.03)), 3] : [0, 0]);
    return [rect(0, 0, 400, 38, C.navy2), ...[C.pink, C.yellow, C.teal].map((c, i) => circ(7, c, { x: 22 + i * 22, y: 19 })), ...type(c1, 90, 0.06, 0.018, C.teal), ...type('checking keys...', 130, 0.34, 0.002, C.navy3), ...type('are you sure?', 170, 0.46, 0.002, C.yellow), ...type(c2, 210, 0.58, 0.02, C.teal), g({ o: on(0.74, 0.96) }, rect(24, 240, 352, 112, C.teal, { rx: 4 }), text('Access', 44, C.night, { x: 200, y: 290 }, 0, 'mono'), text('granted', 44, C.night, { x: 200, y: 334 }, 0, 'mono')), rect(0, -20, cw, 26, C.teal, { x: t => 28 + cur(t)[0] * cw, y: t => 90 + cur(t)[1] * 40, o: t => (t > 0.74 && t < 0.96 ? 0 : (t * 16) % 1 < 0.6 || (t > 0.06 && t < 0.28) ? 1 : 0) }), ...rep(14, i => rect(0, i * 28, 400, 3, C.night, { o: 0.35 }))];
  }),
  loop('matrixrain', 4, C.night, 0.3, () => {
    const r = random(8), abc = 'KX7ZR4HN2EQ9';
    return rep(12, c => { const n = 6 + Math.floor(r() * 3), off = r(), sp = c % 3 ? 1 : 2, H = 400 + n * 32; return g({ x: 18 + c * 33, y: t => ((t * sp + off) % 1) * H - n * 32 }, ...rep(n, i => text(abc[Math.floor(r() * 12)], 30, i === n - 1 ? C.cream : C.teal, { y: i * 32 + 26, o: i === n - 1 ? 1 : 0.12 + (i / n) * 0.8 }, 0, 'mono'))); });
  }),
  loop('scrolltext', 5, C.navy, 0.3, () => {
    const s = k([0, 0], [0.16, 0.25, 'io'], [0.3, 0.25], [0.5, 0.6, 'io'], [0.62, 0.6], [0.86, 1, 'io'], [1, 1]), v: Fn = t => (s(Math.min(1, t + 0.02)) - s(Math.max(0, t - 0.02))) * 60, row = (w: string, y: number, dir: number, bg: string, c: string) => { const W = wide(w, 112); return g({ y }, rect(-60, -92, 520, 134, bg), g({ x: t => (dir > 0 ? -W * 2 : 0) + dir * s(t) * W * 2, kx: t => dir * v(t) * 4 }, ...rep(5, i => text(w, 112, c, { x: W * (i + 0.5), y: 12 })))); };
    return [row('big ', 92, -1, C.yellow, C.navy), row('loud ', 226, 1, C.pink, C.cream), row('type ', 360, -1, C.navy, C.teal), rect(380, 14, 10, 372, C.white, { rx: 5, o: 0.35 }), rect(380, 0, 10, 90, C.white, { rx: 5, y: t => 14 + s(t) * 282 })];
  }),
  loop('circulartext', 6, C.yellow, 0.1, () => {
    const s = 'fresh every day * ', L = letters(s, 40), R = 134;
    return [circ(178, C.navy, { x: 200, y: 200 }), g({ x: 200, y: 200, r: t => t * 360 }, ...L.list.map(l => (l.ch === ' ' ? null : g({ r: ((l.x + l.w / 2) / L.width) * 360 }, l.ch === '*' ? star(5, 15, 7, C.pink, { y: -R - 12 }) : path(l.d, C.cream, { y: -R }))))), circ(98, C.pink, { x: 200, y: 200 }), g({ x: 200, y: 204, s: osc(1, 0.05, 3) }, path('M-54 -6Q-54 -56 0 -56T54 -6V42H-54Z', C.yellow), line('M-24 -44L-16 -12M0 -50V-14M24 -44L16 -12', C.orange, 8), path('M-54 8H54V42H-54Z', C.orange))];
  }),
  loop('sticker', 3.4, C.teal, 0.7, () => {
    const slap = (a: number, x: number, y: number, r: number, n: Kid, edge: Kid) => g({ x, y, r: k([a, r + 30], [a + 0.06, r, 'in']), s: k([a, 2.6], [a + 0.06, 0.92, 'in'], [a + 0.1, 1.04], [a + 0.13, 1], [0.95, 1], [0.99, 0]), o: t => (t > a ? 1 : 0) }, g({ x: 6, y: 9, o: 0.3 }, edge), edge, n), W = C.white;
    return [slap(0.06, 132, 128, -12, g({}, circ(62, C.yellow), eyes(40, 8, C.navy, { y: -12 }), path('M-32 10H32Q26 42 0 42T-32 10Z', C.navy)), circ(76, W)), slap(0.24, 284, 136, 10, path(HEART, C.pink, { s: 1.6 }), path(HEART, W, { s: 1.6, stroke: W, 'stroke-width': 18, 'stroke-linejoin': 'round' })), slap(0.42, 200, 304, -5, text('so good', 80, C.navy, { y: 22 }), outline('so good', 80, W, 30, { y: 22 })), slap(0.58, 340, 236, 16, path('M10 -48L-30 8H-4L-14 48L30 -12H4Z', C.orange), path('M10 -48L-30 8H-4L-14 48L30 -12H4Z', W, { stroke: W, 'stroke-width': 22, 'stroke-linejoin': 'round' }))];
  }),
  loop('brushtype', 4, C.cream, 0.7, () => {
    // Fat, dry strokes: the word is one swipe after another with bristle gaps at the end.
    const S: [number, number][][] = [[[70, 110], [84, 180], [78, 290]], [[60, 130], [130, 96], [160, 140], [120, 184], [84, 196]], [[92, 196], [130, 240], [176, 290]], [[214, 176], [208, 240], [228, 286], [262, 276], [274, 226], [278, 178]], [[272, 230], [284, 280], [306, 288]], [[318, 178], [320, 232], [324, 284]], [[322, 216], [342, 180], [366, 196], [370, 240], [374, 286]]], at = [0.05, 0.13, 0.24, 0.33, 0.45, 0.52, 0.57], c = C.navy;
    return [...S.map((p, i) => { const T = trace(curve(24, u => { const n = p.length - 1, q = Math.min(n - 1, Math.floor(u * n)), f = u * n - q, a = p[Math.max(0, q - 1)], b = p[q], d = p[q + 1], e = p[Math.min(n, q + 2)]; return [0, 1].map(m => 0.5 * (2 * b[m] + (d[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * f * f + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * f ** 3)) as [number, number]; })), u = k([at[i], 0], [at[i] + 0.09, 1, 'sine'], [0.95, 1]), off = T.at(1); return g({ o: k([0.94, 1], [0.99, 0]) }, drawn(T, u, c, 34), ...[-9, 2, 11].map((d, j) => drawn(T, u, C.cream, 2.4, { x: d, y: j * 2 - 3, o: 0.75 })), ...rep(3, j => circ(3 - j * 0.6, c, { x: off[0] + 20 + j * 9, y: off[1] + 12 - j * 11, s: k([at[i] + 0.08, 0], [at[i] + 0.1, 1]) }))); }), line('M56 344Q200 320 350 340', C.pink, 20, { 'stroke-dasharray': '300 400', 'stroke-dashoffset': k([0.64, 301], [0.76, 0, 'out']), o: k([0.64, 0], [0.645, 1], [0.94, 1], [0.99, 0]) })];
  }),
  loop('gradienttext', 4, C.navy, 0.2, () => {
    const n = 32, cs = [C.yellow, C.orange, C.pink, C.teal, C.yellow], at = (u: number) => { const q = ((u % 1) + 1) % 1 * 4, i = Math.floor(q); return mix(cs[i], cs[i + 1], q - i); };
    return [g({ clip: g({}, text('Glow', 134, '#fff', { x: 200, y: 246 })) }, g({ x: t => -t * 400, kx: -14 }, ...rep(n * 2 + 8, i => rect(-40 + i * 12.5 - 0.5, 60, 13.6, 280, at(i / n)))))];
  }),
  loop('echotype', 3, C.pink, 0.3, () => {
    const n = 7, s = (i: number): Fn => t => (i - 1) * 44 * (0.5 + 0.5 * Math.sin(t * TAU - i * 0.35));
    return [...rep(n, j => { const i = n - 1 - j; return outline('ECHO', 108, C.navy, 4, { x: 200, y: t => 110 + s(i + 1)(t), o: 1 - i * 0.1 }); }), text('ECHO', 108, C.yellow, { x: 200, y: 110 }), outline('ECHO', 108, C.navy, 4, { x: 200, y: 110 })];
  }),
  loop('perspectivetext', 6, C.night, 0.5, () => {
    // Rows shrink toward a point as they climb away.
    const L = ['once', 'upon a time', 'a taco', 'saved', 'the world'], n = L.length, z = (u: number) => 1 / (0.42 + u * 3.2), y = (u: number) => 60 + 350 * z(u) * 0.46;
    return [...rep(26, i => circ(1.4 + (i % 3) * 0.7, C.cream, { x: (i * 89) % 400, y: (i * 53) % 400, o: 0.7 })), ...rep(n, i => { const u: Fn = t => ((i / n + t) % 1); return g({ x: 200, y: t => y(u(t)), sx: t => z(u(t)) * 0.68, sy: t => z(u(t)) * 0.46, o: t => clamp((1 - u(t)) * 4) * clamp(u(t) * 12) }, text(L[i], 64, C.yellow)); }), oval(200, 40, C.night, { x: 200, y: 20, blur: 12 })];
  }),
  loop('serif', 4, C.cream, 0.5, () => {
    // The little feet slide off, and slide back on.
    const u = osc(0.5, 0.5, 1, -0.25);
    const h = (x: number, q: number) => g({ x: t => x + q * (u(t) * 30 - 1) }, path(`M0 0H${q * 40}V-9Q${q * 12} -12 0 -34Z`, C.pink));
    return [text('serif', 58, C.navy, { x: 200, y: 366 }, 0, 'serif'), g({ x: 200, y: 292 }, rect(-32, -216, 64, 216, C.navy), h(-32, -1), h(32, 1), g({ y: -216, sy: -1 }, h(-32, -1), h(32, 1)), ...[[-1, 0], [1, 0], [-1, -216], [1, -216]].map(([q, y]) => ring(42, C.orange, 5, { x: q * 62, y: y + (y ? 8 : -8), 'stroke-dasharray': '8 9', r: t => t * 90 })))];
  }),
  loop('sansserif', 4, C.teal, 0.8, () => {
    // Start with a serif letter and trim every foot away.
    const cut = (i: number) => k([0.16 + i * 0.1, 0], [0.32 + i * 0.1, 1, 'in'], [0.94, 1], [0.99, 0]), foot = (i: number, x: number, y: number, q: number, v: number) => g({ x: t => x + q * cut(i)(t) * 60, y: t => y + cut(i)(t) * cut(i)(t) * 240, r: t => q * cut(i)(t) * 140, o: t => (cut(i)(t) > 0.97 ? 0 : 1) }, path(`M0 0H${q * 38}V${-9 * v}Q${q * 12} ${-12 * v} 0 ${-34 * v}Z`, C.pink)), snip = (i: number, x: number, y: number) => star(4, 24, 7, C.yellow, { x, y, s: k([0.13 + i * 0.1, 0], [0.17 + i * 0.1, 1.2], [0.25 + i * 0.1, 0]) });
    return [g({ x: 200, y: 292 }, rect(-32, -216, 64, 216, C.navy), foot(0, -32, -216, -1, -1), foot(1, 32, -216, 1, -1), foot(2, -32, 0, -1, 1), foot(3, 32, 0, 1, 1), snip(0, -32, -210), snip(1, 32, -210), snip(2, -32, -6), snip(3, 32, -6)), text('sans', 58, C.cream, { x: 200, y: 366 }, 0, 'body')];
  }),
  loop('geometricsans', 4, C.yellow, 0.7, () => {
    // Circles and straight sticks, snapped together into letters.
    const a = k([0.08, 0], [0.32, 1, 'io'], [0.86, 1], [0.98, 0, 'io']), m = (x0: number, y0: number, x1: number, y1: number, n: (p: Props) => Kid) => n({ x: t => lerp(x0, x1, a(t)), y: t => lerp(y0, y1, a(t)) }), W = 25;
    return [g({ o: 0.18 }, ...rep(9, i => line(`M${i * 50} 0V400M0 ${i * 50}H400`, C.navy, 2))), m(80, 90, 92, 216, p => ring(50, C.pink2, W, p)), m(330, 330, 142, 216, p => rect(-W / 2, -62, W, 124, C.navy, p)), m(200, 340, 214, 216, p => ring(50, C.navy, W, p)), m(60, 300, 306, 216, p => ring(50, C.pink2, W, p)), m(330, 90, 356, 166, p => rect(-W / 2, -76, W, 188, C.navy, p)), ...[[92, 216], [214, 216], [306, 216]].map(([x, y]) => circ(5, C.navy, { x, y, o: a }))];
  }),
  loop('humanistsans', 5, C.pink, 0.6, () => {
    // Pen angle leaves thick and thin in the strokes.
    const T = trace(curve(50, u => { const q = -0.6 + u * -5.2; return [200 + Math.cos(q) * 86, 176 + Math.sin(q) * 96]; })), pen = k([0.08, 0], [0.6, 1, 'sine'], [0.92, 1]), pts = rep(51, i => T.at(i / 50)), n = [15, -9];
    return [text('Hello', 88, C.navy, { x: 200, y: 372 }, 0, 'humanist'), g({ clip: g({}, ...rep(50, i => path(`M${pts[i][0] + n[0]} ${pts[i][1] + n[1]}L${pts[i + 1][0] + n[0]} ${pts[i + 1][1] + n[1]}L${pts[i + 1][0] - n[0]} ${pts[i + 1][1] - n[1]}L${pts[i][0] - n[0]} ${pts[i][1] - n[1]}Z`, '#fff', { stroke: '#fff', 'stroke-width': 3 }))) }, drawn(T, pen, C.cream, 60, { 'stroke-linecap': 'butt', o: k([0.93, 1], [0.99, 0]) })), g({ x: t => T.at(pen(t))[0], y: t => T.at(pen(t))[1], o: show(0.02, 0.7) }, line('M-17 10L17 -10', C.navy, 10), path('M-14 6L60 -120L88 -104L14 -10Z', C.yellow))];
  }),
  loop('grotesque', 3.4, C.orange, 0.3, () => [each('Raw', 186, C.navy, 214, i => ({ y: k([0.04 + i * 0.05, 340], [0.16 + i * 0.05, 0, 'expo'], [0.88, 0], [0.97, -320, 'in']) }), -6, 'grotesque'), rect(0, 250, 400, 10, C.navy), text('Poster shout, odd curves', 28, C.navy, { x: 200, y: 300 }, 0, 'grotesque'), text('since 1890', 28, C.cream, { x: 200, y: 340 }, 0, 'grotesque'), ring(30, C.pink2, 8, { x: 168, y: 158, s: k([0.4, 0], [0.5, 1.3, 'back'], [0.58, 1], [0.84, 1], [0.9, 0]) })]),
  loop('slabserif', 3.4, C.cream, 0.6, () => {
    const d = (a: number, y: number): Fn => k([a, -160], [a + 0.09, y, 'in'], [a + 0.12, y - 8], [a + 0.15, y], [0.9, y], [0.98, 500, 'in']);
    return [rect(34, 30, 332, 340, C.yellow, { stroke: C.navy, 'stroke-width': 9 }), rect(48, 44, 304, 312, 'none', { stroke: C.navy, 'stroke-width': 3 }), text('WANTED', 62, C.navy, { x: 200, y: d(0.06, 116) }, 0, 'slab'), rect(62, 0, 276, 10, C.navy, { y: d(0.2, 136) }), text('SNACKS', 62, C.pink2, { x: 200, y: d(0.3, 212) }, 0, 'slab'), rect(62, 0, 276, 10, C.navy, { y: d(0.42, 232) }), text('REWARD: HUGS', 30, C.navy, { x: 200, y: d(0.5, 284) }, 0, 'slab'), ...[-1, 0, 1].map(i => star(5, 17, 8, C.navy, { x: 200 + i * 60, y: d(0.6, 322) }))];
  }),
  loop('scriptface', 4.4, C.pink2, 0.7, () => {
    const W = wide('Darling', 146, 0, 'script'), u = k([0.06, 0], [0.62, 1, 'sine'], [0.92, 1]);
    return [g({ clip: rect(-40, 40, 440, 300, '#fff', { x: t => -400 + u(t) * (W + 60) + (200 - W / 2), kx: -14 }), o: k([0.92, 1], [0.99, 0]) }, text('Darling', 146, C.cream, { x: 200, y: 236 }, 0, 'script'), line('M70 290Q200 262 330 286Q300 304 270 292', C.yellow, 5)), star(4, 18, 5, C.yellow, { x: t => 200 - W / 2 + u(t) * W, y: t => 200 + Math.sin(t * 40) * 34, r: t => t * 400, o: show(0.06, 0.66) }), ...rep(4, i => star(4, 13, 4, C.cream, { x: [60, 350, 320, 90][i], y: [90, 110, 330, 320][i], s: osc(0.6, 0.4, 2, i * 0.27) }))];
  }),
  loop('calligraphy', 5, C.cream, 0.7, () => {
    // A flat nib held at 45 degrees: wide one way, hairline the other.
    const T = trace(curve(90, u => [60 + u * 280 + Math.sin(u * TAU * 3) * 30, 190 + Math.cos(u * TAU * 3) * 84])), u = k([0.06, 0], [0.74, 1, 'lin'], [0.92, 1]), n = [15, -15], P = rep(91, i => T.at(i / 90));
    return [guide(100, C.cream2), guide(280, C.cream2), g({ clip: g({}, ...rep(90, i => path(`M${P[i][0] + n[0]} ${P[i][1] + n[1]}L${P[i + 1][0] + n[0]} ${P[i + 1][1] + n[1]}L${P[i + 1][0] - n[0]} ${P[i + 1][1] - n[1]}L${P[i][0] - n[0]} ${P[i][1] - n[1]}Z`, '#fff', { stroke: '#fff', 'stroke-width': 3 }))), o: k([0.92, 1], [0.98, 0]) }, drawn(T, u, C.navy, 46, { 'stroke-linecap': 'butt' })), g({ x: t => T.at(u(t))[0], y: t => T.at(u(t))[1], o: show(0.02, 0.82) }, path('M-17 17L17 -17L44 -40L20 -4Z', C.orange), path('M18 -10L40 -36L130 -180L100 -176Z', C.pink)), text('thick and thin', 34, C.navy, { x: 200, y: 354 }, 0, 'serif')];
  }),
  loop('displayface', 4, C.yellow, 0.3, () => {
    // Glorious at poster size, mush at footnote size.
    const s = k([0.1, 1], [0.4, 0.13, 'io'], [0.6, 0.13], [0.9, 1, 'io']), bad = on(0.42, 0.6), good: Fn = t => 1 - bad(t);
    return [g({ x: 200, y: 190, s }, text('Showtime', 72, C.navy, { y: 20 }), text('tonight only, one night', 28, C.pink2, { y: 78 })), ring(66, C.navy, 10, { x: 200, y: 200, s: k([0.38, 0], [0.45, 1, 'back'], [0.58, 1], [0.63, 0]) }), line('M47 47L86 86', C.navy, 18, { x: 200, y: 200, s: k([0.38, 0], [0.45, 1, 'back'], [0.58, 1], [0.63, 0]) }), g({ x: 200, y: 342 }, tick(C.navy, 13, { s: 1.4, o: good }), line('M-18 -18L18 18M18 -18L-18 18', C.pink2, 13, { o: bad }))];
  }),
  loop('monospace', 4, C.navy, 0.5, () => {
    const z = 88, w = wide('M', z, 0, 'mono'), rows: [string, FaceName, number][] = [['Milli', 'mono', 152], ['Milli', 'geometric', 312]];
    return rows.flatMap(([s, f, y], r) => { const L = letters(s, z, 0, f), x0 = 200 - L.width / 2; return [...L.list.map((l, i) => rect(x0 + l.x + 2, y - 78, l.w - 4, 100, r ? C.navy2 : C.teal, { rx: 6, o: k([0.06 + i * 0.05 + r * 0.36, 0], [0.12 + i * 0.05 + r * 0.36, 1], [0.92, 1], [0.98, 0]) })), text(s, z, r ? C.cream : C.navy, { x: 200, y }, 0, f), r ? null : text(s, z, C.cream, { x: 200, y, o: t => 1 - clamp((t - 0.06) * 5) * (t < 0.92 ? 1 : 1 - clamp((t - 0.92) * 16)) }, 0, f), ...(r ? [] : rep(5, i => box(w - 14, 7, C.yellow, { x: x0 + w * (i + 0.5), y: y + 34, sx: k([0.2 + i * 0.04, 0], [0.28 + i * 0.04, 1, 'out'], [0.92, 1], [0.98, 0]) })))]; });
  }),
  loop('fontweight', 4, C.cream, 0.9, () => {
    const F: FaceName[] = ['thin', 'light', 'medium', 'geometric', 'heavy'], y = [62, 128, 200, 280, 372], z = [50, 56, 66, 76, 92], a: Fn = t => (t < 0.9 ? t / 0.9 * 5 : 0), at = (t: number) => Math.min(4, Math.floor(a(t)));
    return F.map((f, i) => g({}, rect(0, y[i] - z[i] * 0.82, 400, z[i] * 1.12, C.yellow, { o: t => (at(t) === i ? 1 : 0) }), text('Heavy', z[i], C.navy, { x: 200, y: y[i], s: t => (at(t) === i ? 1.04 : 1) }, 0, f)));
  }),
  loop('condensed', 4, C.orange, 0.2, () => {
    const u = osc(0.5, 0.5, 1, 0.25), sx: Fn = t => 0.55 + u(t) * 1.0, L = letters('WIDE', 150, 0, 'condensed');
    return [g({ x: 200, y: 246 }, ...L.list.map(l => path(l.d, C.navy, { x: t => (l.x + l.w / 2 - L.width / 2) * sx(t), sx, sy: t => 1.5 - u(t) * 0.75 }))), ...[-1, 1].map(q => g({ x: t => 200 + q * ((L.width / 2) * sx(t) + 20), y: 320 }, line('M0 -18V18', C.cream, 8), line(`M${-q * 6} 0H${-q * 34}`, C.cream, 6))), line(t => `M${(200 - (L.width / 2) * sx(t)).toFixed(1)} 320H${(200 + (L.width / 2) * sx(t)).toFixed(1)}`, C.cream, 6)];
  }),
  loop('kerning', 4, C.cream, 0.7, () => {
    const s = 'WAVE', z = 130, L = letters(s, z, 10, 'heavy').list, gap = [0, -24, -46, -54], u = k([0.18, 0], [0.5, 1, 'io'], [0.88, 1], [0.98, 0, 'io']), tot = L[3].x + L[3].w, x = (i: number): Fn => t => 200 + (L[i].x + L[i].w / 2 - tot / 2) * 0.86 + (gap[i] + 27) * u(t);
    return [...L.map((l, i) => path(l.d, C.navy, { x: x(i), y: 236, s: 0.86 })), ...[1, 2].map(i => g({ x: t => (x(i)(t) + x(i + 1)(t)) / 2 - (i === 1 ? 6 : -4), o: t => 1 - u(t) }, box(26, 128, C.pink, { y: 192, rx: 4, o: 0.35, kx: i === 1 ? 20 : -20 }))), g({ x: 200, y: 312 }, ...[-1, 1].map(q => line('M0 0H46M14 -14L0 0L14 14', C.pink, 9, { sx: q, x: t => q * (90 - u(t) * 52) })))];
  }),
  loop('linespacing', 4, C.sky, 0.2, () => {
    const g_: Fn = t => 47 + 45 * (0.5 + 0.5 * Math.sin(t * TAU)), L = ['Give the', 'lines some', 'room to', 'breathe'];
    return [...L.map((s, i) => text(s, 46, C.navy, { x: 178, y: t => 214 + (i - 1.5) * g_(t) }, 0, 'body')), ...rep(3, i => g({ x: 352, y: t => 200 + (i - 1) * g_(t) }, line(t => `M0 ${(-g_(t) / 2 + 7).toFixed(1)}V${(g_(t) / 2 - 7).toFixed(1)}`, C.pink2, 7), line(t => `M-11 ${(-g_(t) / 2 + 5).toFixed(1)}H11M-11 ${(g_(t) / 2 - 5).toFixed(1)}H11`, C.pink2, 6)))];
  }),
  loop('xheight', 4, C.navy, 0.5, () => {
    // Capital stays, lowercase grows and shrinks between the two lines.
    const u: Fn = t => 0.72 + 0.34 * (0.5 + 0.5 * Math.sin(t * TAU)), X = 92, base = 262;
    return [rect(0, 0, 400, 1, C.pink, { y: base, sy: t => -X * u(t), o: 0.9 }), text('H', 168, C.cream, { x: 92, y: base }, 0, 'geometric'), text('x', 168, C.yellow, { x: 206, y: base, s: u }, 0, 'geometric'), text('e', 168, C.yellow, { x: 312, y: base, s: u }, 0, 'geometric'), guide(base, C.cream), guide(base - 118, C.navy3), line('M10 0H390', C.cream, 4, { 'stroke-dasharray': '10 10', y: t => base - X * u(t) }), text('x-height', 36, C.cream, { x: 200, y: 338 }, 0, 'body')];
  }),
  loop('ligature', 4, C.pink, 0.6, () => {
    // The f reaches over and swallows the dot of the i.
    const u = k([0.14, 0], [0.4, 1, 'io'], [0.84, 1], [0.98, 0, 'io']), W = 32;
    return [g({ x: t => 126 + u(t) * 22, y: 300 }, line('M0 0V-138Q0 -206 66 -202', C.navy, W, { 'stroke-linecap': 'butt' }), line('M-44 -112H44', C.navy, W - 6, { 'stroke-linecap': 'butt' })), line(t => `M${(188 + u(t) * 22).toFixed(1)} 98H${(188 + u(t) * 76).toFixed(1)}Q${(190 + u(t) * 98).toFixed(1)} 98 ${(190 + u(t) * 98).toFixed(1)} ${(98 + u(t) * 26).toFixed(1)}`, C.navy, W, { o: t => clamp(u(t) * 5), 'stroke-linecap': 'round' }), line(t => `M170 188H${(170 + u(t) * 118).toFixed(1)}`, C.navy, W - 6, { 'stroke-linecap': 'butt', o: t => clamp(u(t) * 5) }), g({ x: t => 306 - u(t) * 18, y: 300 }, line('M0 0V-112', C.navy, W, { 'stroke-linecap': 'butt' }), circ(20, C.yellow, { y: t => -164 - u(t) * 36, s: t => 1 - clamp(u(t) * 1.4 - 0.4) })), text('f + i', 40, C.cream, { x: 200, y: 362, o: t => 1 - u(t) }), text('one shape', 40, C.cream, { x: 200, y: 362, o: u })];
  }),
  loop('stylisticalt', 4.4, C.cream, 0.6, () => {
    const F: FaceName[] = ['serif', 'script', 'slab', 'brand'], at = (t: number) => Math.min(3, Math.floor(t * 4)), z = [150, 230, 140, 150], swash = trace(curve(30, u => [110 - Math.sin(u * Math.PI) * 60 + u * 120, 190 + u * 110 + Math.sin(u * TAU) * 24]));
    return [...F.map((f, i) => text('R', z[i], C.pink2, { x: 104, y: 206, o: on(i / 4, (i + 1) / 4), s: k([i / 4, 0.8], [i / 4 + 0.05, 1, 'back']) }, 0, f)), text('ose', 118, C.navy, { x: 266, y: 206 }, 0, 'serif'), drawn(swash, k([0.28, 0], [0.42, 1, 'io']), C.pink2, 7, { o: on(0.25, 0.5) }), ...F.map((f, i) => g({ x: 80 + i * 80, y: 322 }, box(66, 66, t => (at(t) === i ? C.yellow : C.cream2), { rx: 12 }), text('R', [44, 58, 42, 46][i], C.navy, { y: 16 }, 0, f)))];
  }),
  loop('smallcaps', 4.4, C.teal, 0.7, () => {
    const s = (u: Fn): Fn => t => 0.74 + 0.26 * u(t), u = k([0.1, 1], [0.34, 0, 'io'], [0.86, 0], [0.98, 1, 'io']), word = 'QUIET', z = 74, L = letters(word, z, 4, 'geometric').list, xs = (t: number) => { let x = 0; return L.map((l, i) => { const k_ = i ? s(u)(t) : 1, w = (l.w + 4) * k_, m = x + w / 2; x += w; return m; }).map(v => v - x / 2); };
    return [text('LOUD', 104, C.navy, { x: 200, y: 150, s: osc(1, 0.03, 4) }, 2, 'geometric'), rect(60, 190, 280, 6, C.navy, { rx: 3 }), ...L.map((l, i) => path(l.d, C.cream, { x: t => 200 + xs(t)[i], y: 288, s: i ? s(u) : 1 })), line('M60 0H340', C.yellow, 4, { 'stroke-dasharray': '8 9', y: t => 288 - 52 * s(u)(t) }), line('M60 288H340', C.yellow, 4, { 'stroke-dasharray': '8 9' })];
  }),
  loop('inktrap', 4.4, C.cream, 0.6, () => {
    // Ink creeps into the corner. A notch gives it somewhere to go.
    const ink = k([0.1, 0], [0.4, 1, 'out'], [0.88, 1], [0.98, 0]), leg = `M-74 110V-110H-22V-20L56 -110H92V-86L18 0L92 86V110H56L-22 20V110Z`, side = (x: number, trap: boolean) => g({ x, y: 176, s: 0.92 }, path(leg, C.navy), trap ? g({}, path('M-22 -40L-48 0L-22 40L-22 20L-2 0L-22 -20Z', C.cream), path('M30 -14L2 0L30 14L44 0Z', C.cream)) : null, trap ? g({}, ...[[-30, -18], [-30, 18]].map(([a, b]) => circ(t => 14 * ink(t) + 0.1, C.navy, { x: a, y: b }))) : circ(t => 34 * ink(t) + 0.1, C.navy, { x: -4, y: 0 }), ring(56, trap ? C.teal : C.pink, 7, { s: k([0.44, 0], [0.54, 1, 'back'], [0.88, 1], [0.94, 0]) }));
    return [side(106, false), side(300, true), line('M200 50V310', C.cream2, 6), line('M-15 -15L15 15M15 -15L-15 15', C.pink, 12, { x: 100, y: 340, s: k([0.5, 0], [0.6, 1, 'back'], [0.88, 1], [0.94, 0]) }), tick(C.teal, 12, { x: 296, y: 340, s: k([0.5, 0], [0.6, 1.1, 'back'], [0.88, 1.1], [0.94, 0]) })];
  }),
  loop('fontpairing', 5, C.pink, 0.4, () => {
    const pairs: [FaceName, FaceName, number, number, string, string][] = [['serifblack', 'light', 66, 28, C.cream, C.navy], ['slab', 'mono', 56, 23, C.yellow, C.pink2], ['script', 'geometric', 96, 23, C.navy, C.cream]];
    return [cuts(pairs.map(([a, b, z, q, bg, c], i) => { const T = i / 3; return [T, g({}, full(bg), g({ clip: rect(0, 60, 400, 150, '#fff') }, text('Sunday', z * 1.25, c, { x: 200, y: k([T, 330], [T + 0.08, 178, 'expo'], [T + 0.3, 178], [T + 0.333, 20, 'in']) }, 0, a)), rect(150, 214, 100, 6, c, { sx: k([T + 0.04, 0], [T + 0.1, 1, 'out']) }), g({ o: k([T + 0.06, 0], [T + 0.12, 1], [T + 0.3, 1], [T + 0.33, 0]) }, text('Slow coffee, long', q, c, { x: 200, y: 268 }, 0, b), text('walks, no alarms', q, c, { x: 200, y: 268 + q * 1.4 }, 0, b)))]; })), ...rep(3, i => circ(7, t => (Math.min(2, Math.floor(t * 3)) === i ? C.pink : C.navy3), { x: 176 + i * 24, y: 366 }))];
  }),
  loop('hierarchytype', 4.4, C.cream, 0.7, () => {
    const u = k([0.14, 0], [0.38, 1, 'io'], [0.88, 1], [0.99, 0, 'io']), row = (s: string, y0: number, y1: number, s0: number, s1: number, c: string, f: FaceName) => text(s, 100, t => mix(C.navy, c, u(t)), { x: 200, y: t => lerp(y0, y1, u(t)), s: t => lerp(s0, s1, u(t)) }, 0, f), eye = k([0.42, 0], [0.54, 0], [0.62, 1, 'io'], [0.72, 2, 'io'], [0.86, 2]);
    return [row('Free pizza', 112, 164, 0.36, 0.64, C.pink2, 'heavy'), row('Friday at noon', 184, 236, 0.36, 0.38, C.navy, 'geometric'), row('Room 4, bring a friend', 256, 288, 0.32, 0.25, C.navy3, 'medium'), g({ x: 26, y: t => [138, 224, 280][Math.round(eye(t))], o: show(0.4, 0.88) }, path('M-14 -13L10 0L-14 13Z', C.yellow, { stroke: C.navy, 'stroke-width': 4 })), ...[138, 224, 280].map((y, i) => circ(15, C.navy, { x: 374, y, s: k([0.42 + i * 0.12, 0], [0.48 + i * 0.12, 1, 'back'], [0.88, 1], [0.92, 0]) })), ...[138, 224, 280].map((y, i) => text(String(i + 1), 20, C.yellow, { x: 374, y: y + 7, s: k([0.42 + i * 0.12, 0], [0.48 + i * 0.12, 1, 'back'], [0.88, 1], [0.92, 0]) }, 0, 'body'))];
  }),
  loop('baselineshift', 3.6, C.yellow, 0.5, () => { const d = [-30, 24, -14, 34, -26], u = k([0.12, 0], [0.3, 1, 'back'], [0.44, 1], [0.56, -0.8, 'io'], [0.72, -0.8], [0.88, 0, 'back']); return [line('M20 236H380', C.navy, 5, { 'stroke-dasharray': '3 13' }), each('Wonky', 90, C.pink2, 236, i => ({ y: t => d[i] * u(t), r: t => d[i] * u(t) * 0.16 })), ...letters('Wonky', 90).list.map((l, i) => line(t => `M0 0V${(d[i] * u(t)).toFixed(1)}`, C.navy, 5, { x: 200 + l.x + l.w / 2 - wide('Wonky', 90) / 2, y: 236, o: t => Math.min(1, Math.abs(u(t)) * 3) }))]; }),
  loop('textanimator', 4, C.navy, 0.46, () => {
    // A selector sweeps, and whatever it has passed gets the recipe applied.
    const s = 'ANIMATE', z = 70, W = wide(s, z), u = k([0.08, 0], [0.74, 1.2, 'lin'], [0.9, 1.2], [0.98, 0, 'lin']), f = (x: number) => (t: number) => clamp((u(t) * (W + 40) - (x + W / 2)) / 70);
    return [each(s, z, C.cream, 236, (_, x) => ({ y: t => (1 - f(x)(t)) * 90, r: t => (1 - f(x)(t)) * -40, s: t => 0.3 + f(x)(t) * 0.7, o: t => f(x)(t) })), rect(0, 130, 5, 150, C.yellow, { x: t => 200 - W / 2 + u(t) * W, o: show(0.04, 0.82) }), path('M-12 0H12L0 16Z', C.yellow, { x: t => 202 - W / 2 + u(t) * W, y: 116, o: show(0.04, 0.82) }), ...[['Position', C.pink], ['Rotate', C.teal], ['Scale', C.orange]].map(([n, c], i) => g({ x: 80 + i * 120, y: 336 }, box(108, 40, c, { rx: 20 }), text(n, 22, C.navy, { y: 7 }, 0, 'body')))];
  }),
  loop('rangeselector', 4.4, C.teal, 0.4, () => {
    // The hump above is the selector. Letters rise by exactly that much.
    const s = 'SELECT', z = 84, W = wide(s, z), c: Fn = t => -W / 2 - 60 + t * (W + 120), tri = (x: number, t: number) => Math.max(0, 1 - Math.abs(x - c(t)) / 92);
    return [path(t => `M${(200 + c(t) - 92).toFixed(1)} 122L${(200 + c(t)).toFixed(1)} 44L${(200 + c(t) + 92).toFixed(1)} 122Z`, C.yellow), line('M20 122H380', C.navy, 6), ...[-92, 92].map(q => line('M0 -14V178', C.navy, 4, { x: t => 200 + c(t) + q, y: 122, 'stroke-dasharray': '7 9' })), each(s, z, C.navy, 300, (_, x) => ({ y: t => -tri(x, t) * 74, s: t => 1 + tri(x, t) * 0.3 })), each(s, z, C.cream, 300, (_, x) => ({ y: t => -tri(x, t) * 74, s: t => 1 + tri(x, t) * 0.3, o: t => tri(x, t) }))];
  }),
  loop('wigglyselector', 2.4, C.orange, 0.1, () => { const r = random(17), q = rep(8, () => rep(12, () => r() * 2 - 1)), h = (t: number) => Math.min(11, Math.floor(t * 12)); return [each('jitters', 98, C.navy, 236, i => ({ x: t => q[i][h(t)] * 7, y: t => q[(i + 3) % 8][h(t)] * 22, r: t => q[(i + 5) % 8][h(t)] * 14, s: t => 1 + q[(i + 1) % 8][h(t)] * 0.16 })), ...rep(2, j => line(t => 'M' + rep(18, i => `${20 + i * 21} ${(j ? 320 : 96) + (q[(i + j) % 8][(h(t) + i) % 12] * 11)}`).map(v => { const [a, b] = v.split(' '); return `${a} ${(+b).toFixed(1)}`; }).join('L'), C.yellow, 7))]; }),
  loop('characteroffset', 4, C.night, 0.8, () => {
    // Every slot rolls through the alphabet by the same shrinking amount.
    const s = 'HELLO', abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', n = k([0.06, 9], [0.7, 0, 'out'], [0.92, 0], [0.99, 9, 'in']);
    return [...[...s].map((ch, i) => { const c = abc.indexOf(ch), H = 92; return g({ x: 60 + i * 70, y: 200 }, box(62, 104, C.navy2, { rx: 10 }), g({ clip: box(62, 104, '#fff', { rx: 10 }) }, g({ y: t => -n(t) * H + 28 }, ...rep(11, j => text(abc[(c + j) % 26], 78, j ? C.teal : C.yellow, { y: j * H }, 0, 'mono'))))); }), g({ x: 200, y: 324 }, box(130, 52, C.pink, { rx: 26 }), ...rep(10, j => text(`+${j}`, 34, C.cream, { y: 12, o: t => (Math.round(n(t)) === j ? 1 : 0) }, 0, 'mono')))];
  }),
  loop('perchar3d', 4.4, C.pink, 0.05, () => {
    const s = 'DEPTH', a = (i: number): Fn => { const f = k([0.08 + i * 0.05, 0], [0.4 + i * 0.05, 180, 'io'], [0.52 + i * 0.05, 180], [0.78 + i * 0.04, 360, 'io']); return t => (f(t) / 180) * Math.PI; };
    return [g({ x: 200, y: 262 }, ...letters(s, 90).list.map((l, i) => { const x = l.x + l.w / 2 - wide(s, 90) / 2, f = a(i), z: Fn = t => Math.sin(f(t)); return g({ x: t => x * (1 + Math.abs(z(t)) * 0.12), s: t => 1 + z(t) * 0.42, y: t => z(t) * 40 - Math.abs(z(t)) * 30 }, ...rep(5, d => path(l.d, C.pink2, { x: t => (d + 1) * 2.4 * Math.cos(f(t) + 1.2), sx: t => Math.cos(f(t)) || 0.01 })), path(l.d, t => (Math.cos(f(t)) > 0 ? C.navy : C.yellow), { sx: t => { const c = Math.cos(f(t)); return Math.abs(c) < 0.02 ? 0.02 : Math.abs(c); } })); })), ...letters(s, 90).list.map((l, i) => oval(26, 6, C.navy, { x: 200 + l.x + l.w / 2 - wide(s, 90) / 2, y: 312, o: 0.25, s: t => 1 - Math.sin(a(i)(t)) * 0.4 }))];
  }),
  loop('randomorder', 3.6, C.yellow, 0.5, () => {
    const s = 'SPARKLE', ord = [4, 1, 6, 0, 3, 5, 2], a = (i: number) => 0.06 + ord[i] * 0.075, b = (i: number) => 0.8 + ((ord[i] * 3) % 7) * 0.02;
    return [each(s, 74, C.navy, 226, i => ({ s: k([a(i), 0], [a(i) + 0.07, 1, 'back'], [b(i), 1], [b(i) + 0.05, 0, 'in']) })), ...letters(s, 74).list.map((l, i) => { const x = 200 + l.x + l.w / 2 - wide(s, 74) / 2; return g({ x }, star(4, 34, 9, C.pink, { y: 130, s: k([a(i), 0], [a(i) + 0.03, 1], [a(i) + 0.12, 0]), r: t => t * 200 }), circ(17, C.navy, { y: 286, s: k([a(i), 0], [a(i) + 0.04, 1, 'back'], [b(i), 1], [b(i) + 0.05, 0]) }), text(String(ord[i] + 1), 22, C.yellow, { y: 294, s: k([a(i), 0], [a(i) + 0.04, 1, 'back'], [b(i), 1], [b(i) + 0.05, 0]) }, 0, 'body')); })];
  }),
  loop('blurin', 4, C.navy, 0.6, () => [each('soft', 128, C.cream, 196, i => ({ blur: k([0.06 + i * 0.05, 26], [0.3 + i * 0.05, 0.01, 'out'], [0.8, 0.01], [0.94, 26, 'in']), o: k([0.06 + i * 0.05, 0], [0.26 + i * 0.05, 1], [0.8, 1], [0.94, 0]), s: k([0.06 + i * 0.05, 1.3], [0.32 + i * 0.05, 1, 'out']) })), each('landing', 78, C.yellow, 290, i => ({ blur: k([0.24 + i * 0.03, 22], [0.44 + i * 0.03, 0.01, 'out'], [0.82, 0.01], [0.95, 22, 'in']), o: k([0.24 + i * 0.03, 0], [0.42 + i * 0.03, 1], [0.82, 1], [0.95, 0]) }))]),
  loop('lineanchor', 4.4, C.teal, 0.7, () => { const L = ['Pack light.', 'Leave early.', 'Call your mom.', 'Eat the snack.']; return L.flatMap((s, i) => { const a = 0.06 + i * 0.14, y = 104 + i * 76, W = letters(s, 42, 0, 'body').width; return [g({ clip: rect(40, y - 44, 360, 60, '#fff') }, text(s, 42, t => (t < a + 0.14 && i < 3 ? C.cream : C.navy), { x: 72 + W / 2, y: k([a, y + 64], [a + 0.11, y, 'out'], [0.9, y], [0.97, y - 64, 'in']) }, 0, 'body')), rect(46, 0, 9, 44, C.yellow, { rx: 4, y: y - 37, sy: k([a, 0], [a + 0.08, 1, 'out'], [0.9, 1], [0.96, 0]) })]; }); }),
  loop('scaletext', 3, C.orange, 0.5, () => { const s = k([0.08, 0], [0.3, 1.14, 'out'], [0.38, 0.97], [0.45, 1], [0.84, 1.04], [0.94, 0, 'in']); return [...rep(3, i => outline('GROW', 96, C.pink2, 3, { x: 200, y: 200, s: k([0.08, 0], [0.24 + i * 0.05, 0.4 + i * 0.25, 'out'], [0.5, 0.4 + i * 0.25]), o: k([0.3, 0.8], [0.46, 0]) })), g({ x: 200, y: 200, s }, text('GROW', 96, C.cream, { y: 38 })), line('M0 0H70M54 -14L70 0L54 14', C.navy, 9, { x: 296, y: 316, r: -45, s, o: 0.9 })]; }),
  loop('trackingtight', 3.8, C.yellow, 0.6, () => {
    const u = k([0.14, 26], [0.36, -7, 'expo'], [0.86, -7], [0.98, 26, 'io']), L = letters('PACKED', 78, 0, 'heavy').list, W = wide('PACKED', 78, 0, 'heavy'), z: Fn = t => 1.12 - clamp(u(t) / 26) * 0.34;
    return [g({ x: 200, y: 226, s: z }, ...L.map((l, i) => path(l.d, C.navy, { x: t => l.x + l.w / 2 - W / 2 + (i - 2.5) * u(t) }))), ...[-1, 1].map(q => g({ x: t => 200 + q * (W / 2 + 2.5 * u(t)) * z(t) + q * 8, y: 300 }, line('M0 -20V20', C.pink2, 9), line(`M${-q * 8} 0H${-q * 44}M${-q * 30} -13L${-q * 44} 0L${-q * 30} 13`, C.pink2, 8)))];
  }),
  loop('audiovisualizer', 4, C.navy, 0.1, () => {
    const h = (i: number, n: number) => (t: number) => 0.18 + 0.82 * Math.abs(Math.sin(t * TAU * n + i * 0.9) * Math.cos(t * TAU * 2 + i * 0.37)), n = 32;
    return [circ(t => 86 + h(0, 4)(t) * 14, C.pink, { x: 200, y: 172 }), ...rep(n, i => g({ x: 200, y: 172, r: (i * 360) / n }, box(8, 60, i % 2 ? C.yellow : C.teal, { rx: 4, y: t => -106 - h(i, 3)(t) * 22, sy: t => 0.15 + h(i, 3)(t) }))), g({ x: 200, y: 172, s: t => 1 + h(0, 4)(t) * 0.06 }, box(30, 58, C.cream, { rx: 15, y: -12 }), path('M-28 -8Q-28 30 0 30T28 -8', 'none', { stroke: C.cream, 'stroke-width': 7, 'stroke-linecap': 'round' }), line('M0 30V46', C.cream, 7)), line(t => 'M' + rep(45, i => `${i * 9 + 2} ${(362 + Math.sin(i * 0.8 + t * TAU * 4) * 22 * h(3, 2)(t) * Math.sin((i / 44) * Math.PI)).toFixed(1)}`).join('L'), C.cream, 5)];
  }),
];
