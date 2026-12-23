import { loop, type Kid, type Props, type Str } from '../engine.ts';
import { clamp, k, lerp, on, osc, random, rep, TAU, type Fn } from '../motion.ts';
import { C } from '../palette.ts';
import { block, box, buddy, circ, curve, drawn, during, eyes, g, ground, HEART, line, oval, path, person, pointer, rect, spell, star, text, trace, tree } from '../parts.ts';
import { city, cuts, day, forest, portrait, talking } from '../scenes.ts';
import { letters, type FaceName } from '../type.ts';

const full = (c: Str, p: Props = {}) => rect(-60, -60, 520, 520, c, p);
/** Letters drawn as an outline only. */
const outline = (s: string, size: number, color: Str, width: number, p: Props = {}, tracking = 0, font: FaceName = 'brand') => g({ stroke: color, 'stroke-width': width, 'stroke-linejoin': 'round', ...p }, text(s, size, 'none', {}, tracking, font));
const wide = (s: string, size: number, tracking = 0, font: FaceName = 'brand') => letters(s, size, tracking, font).width;
/** Fades at both ends so a loop can restart cleanly. */
const show = (a: number, b: number): Fn => k([a, 0], [a + 0.04, 1], [b - 0.04, 1], [b, 0]);

export default [
  loop('extrudedtype', 4, C.yellow, 0.2, () => {
    const a = (t: number) => Math.sin(t * TAU);
    return [...rep(14, i => text('BLOCK', 92, i > 11 ? C.pink2 : C.navy, { x: t => 200 + a(t) * (14 - i) * 3.4, y: t => 236 + (14 - i) * (2.6 + Math.cos(t * TAU) * 1) })), text('BLOCK', 92, C.pink, { x: 200, y: 236 }), g({ clip: text('BLOCK', 92, '#fff', { x: 200, y: 236 }) }, rect(-40, 80, 46, 260, C.white, { x: k([0.1, -60], [0.5, 480, 'sine'], [0.51, -60]), kx: -20, o: 0.7 }))];
  }),
  loop('animunderline', 3.4, C.cream, 0.6, () => {
    const u = k([0.14, 0], [0.4, 1, 'io'], [0.8, 1], [0.95, 2, 'io']), t1 = trace(curve(40, v => [70 + v * 262, 238 + Math.sin(v * 9) * 9 - v * 8]));
    return [text('Really', 104, C.navy, { x: 200, y: 212 }), line(t1.d, C.pink, 14, { 'stroke-dasharray': `${t1.len.toFixed(0)} ${(t1.len + 40).toFixed(0)}`, 'stroke-dashoffset': t => t1.len * (1 - u(t)), o: t => (u(t) < 0.01 || u(t) > 1.99 ? 0 : 1) }), pointer({ x: k([0, 330], [0.12, 230, 'out'], [0.8, 230], [1, 330, 'in']), y: k([0, 350], [0.12, 206, 'out'], [0.8, 206], [1, 350, 'in']), s: 1.3 })];
  }),
  loop('callout', 4, C.teal, 0.6, () => {
    const o = show(-1, 0.97), one = trace([[150, 236], [92, 128], [40, 128]]);
    return [ground(330, C.navy2), g({ x: 200, y: 330, s: 1.15 }, block(120, 150, C.orange, { rx: 26 }), rect(-60, -100, 120, 60, C.cream), path('M-34 -150V-172H34V-150Z', C.navy), text('Jam', 42, C.pink2, { y: -58 }), box(74, 18, C.navy, { y: -178, rx: 6 })),
      g({ o }, circ(k([0.1, 0], [0.18, 13, 'back']), C.yellow, { x: 150, y: 236 }), drawn(one, k([0.16, 0], [0.32, 1, 'io']), C.yellow, 7), g({ clip: rect(0, 60, 220, 60, '#fff') }, text('Real fruit', 34, C.navy, { x: 92, y: k([0.3, 180], [0.44, 108, 'out']) })), circ(k([0.44, 0], [0.52, 13, 'back']), C.yellow, { x: 240, y: 170 }), line('M240 170L290 108H372', C.yellow, 7, { 'stroke-dasharray': '162 400', 'stroke-dashoffset': k([0.5, 163], [0.64, 0, 'io']), o: k([0.5, 0], [0.505, 1]) }), g({ clip: rect(230, 30, 180, 66, '#fff') }, text('Lid', 42, C.navy, { x: 332, y: k([0.62, 160], [0.75, 90, 'out']) })))];
  }),
  loop('captionpop', 3.2, C.sky, 0.3, () => {
    const w = ['this', 'part', 'slaps'], T = [0.04, 0.28, 0.52], act = (i: number) => on(T[i], T[i + 1] ?? 0.94);
    return [portrait({ x: 200, y: 330, s: 1.5 }, { top: C.pink, mouth: talking(0, 0.92) }), rect(0, 290, 400, 120, C.navy), ...w.map((s, i) => g({ x: [74, 188, 312][i], y: 364, s: k([T[i], 0], [T[i] + 0.05, 1.35, 'out'], [T[i] + 0.1, 1.1], [(T[i + 1] ?? 0.94) - 0.01, 1.1], [(T[i + 1] ?? 0.94) + 0.03, 0.92], [0.95, 0.92], [0.99, 0]) }, box(wide(s, 44) + 20, 58, C.pink, { y: -17, rx: 12, o: act(i) }), text(s, 44, C.cream)))];
  }),
  loop('creditroll', 7, C.night, 0.5, () => {
    const L: [string, string][] = [['Director', 'Ana Vela'], ['Camera', 'Tom Reed'], ['Editor', 'Kit Moss'], ['Sound', 'Ida Bloom'], ['Color', 'Leo Marsh']], h = 104;
    return [g({ y: t => -t * h * L.length }, ...rep(10, i => { const [a, b] = L[i % 5]; return g({ y: 40 + i * h }, text(a, 22, C.yellow, { x: 200, y: 0 }, 1, 'body'), text(b, 42, C.cream, { x: 200, y: 42 })); })), ...rep(4, i => rect(0, i * 10, 400, 10.5, C.night, { o: 0.9 - i * 0.24 })), ...rep(4, i => rect(0, 390 - i * 10, 400, 10.5, C.night, { o: 0.9 - i * 0.24 }))];
  }),
  loop('glitchtext', 2.6, C.navy, 0.34, () => {
    const r = random(9), beat = rep(26, () => [r(), r(), r()]), b = (t: number) => { const c = (t * 2) % 1; return c > 0.5 && c < 0.86 ? 1 : 0; }, q = (t: number) => beat[Math.floor(t * 26) % 26];
    const slice = (i: number) => { const y = 120 + i * 24; return g({ clip: rect(-60, y, 520, 24.5, '#fff') }, g({ x: t => b(t) * (q(t)[i % 3] - 0.5) * 90 * (i % 2 ? 1 : -1) }, text('ERROR', 100, C.teal, { x: t => 200 - 3 - b(t) * 14 * q(t)[0], y: 236 }), text('ERROR', 100, C.pink, { x: t => 200 + 3 + b(t) * 14 * q(t)[1], y: 236 }), text('ERROR', 100, C.cream, { x: 200, y: 236 }))); };
    return [...rep(6, slice), ...rep(4, i => rect(-60, 0, 520, 7, [C.pink, C.teal, C.yellow, C.cream][i], { y: t => q(t)[i % 3] * 380 + i * 5, o: t => b(t) * 0.8 }))];
  }),
  loop('highlightersweep', 3.4, C.cream, 0.6, () => [
    text('Read', 70, C.navy, { x: 200, y: 112 }), path('M52 146L352 138L346 226L46 232Z', C.yellow, { clip: rect(0, 100, 400, 200, '#fff', { x: k([0.16, -360], [0.42, 0, 'io'], [0.84, 0], [0.97, 400, 'in']) }) }), text('this bit', 88, C.navy, { x: 200, y: 216 }), text('first', 70, C.navy, { x: 200, y: 312 }),
    g({ x: k([0, 460], [0.14, 50, 'io'], [0.42, 354, 'io'], [0.6, 470, 'in']), y: 190, r: 24 }, path('M-14 0L-20 -34H20L14 0L4 14H-10Z', C.yellow), rect(-24, -78, 48, 46, C.navy, { rx: 4 }), rect(-24, -220, 48, 146, C.pink, { rx: 8 }))]),
  loop('liquidtext', 4, C.pink, 0.3, () => {
    const L = letters('MELT', 118).list, W = wide('MELT', 118), waves = (n: number, y: number, a: number, s: number, c: string) => path(t => 'M-20 420' + rep(15, i => `L${i * 32 - 20} ${(y + Math.sin(i * 0.8 + t * TAU * n) * a + Math.sin(i * 1.7 - t * TAU) * s).toFixed(1)}`).join('') + 'L460 420Z', c);
    return [...L.map((l, i) => { const x = 200 + l.x + l.w / 2 - W / 2, d: Fn = t => Math.max(0, Math.sin(t * TAU - i * 0.7)); return g({ x, y: 210 }, g({ sy: t => 1 + d(t) * 0.26, kx: t => Math.sin(t * TAU + i) * 5, y: t => d(t) * 26 }, path(l.d, C.cream)), rect(-9, -10, 18, t => 14 + d(t) * 74, C.cream, { rx: 9, x: i % 2 ? 14 : -14 }), circ(t => 9 + d(t) * 6, C.cream, { x: i % 2 ? 14 : -14, y: t => 4 + d(t) * 74 }), circ(8, C.cream, { x: i % 2 ? -12 : 16, y: t => 20 + (((t + i * 0.25) % 1) ** 2) * 210, sy: 1.3 })); }), waves(1, 344, 9, 5, C.cream), waves(-1, 366, 8, 4, C.cream2)];
  }),
  loop('lowerthird', 4.4, C.teal, 0.5, () => {
    const a = k([0.08, -330], [0.2, 0, 'expo'], [0.78, 0], [0.9, -330, 'in']), b = k([0.15, -330], [0.28, 0, 'expo'], [0.74, 0], [0.86, -330, 'in']);
    return [rect(40, 40, 90, 120, C.yellow, { rx: 8 }), tree({ x: 350, y: 330, s: 1.8 }, C.navy2), portrait({ x: 220, y: 400, s: 1.7 }, { top: C.pink, mouth: talking(0.1, 0.9) }), g({ clip: rect(24, 270, 330, 110, '#fff') }, g({ x: b }, rect(24, 334, 226, 40, C.yellow), text('Beekeeper', 26, C.navy, { x: 128, y: 363 }, 0, 'body')), g({ x: a }, rect(24, 274, 280, 62, C.navy), rect(24, 274, 12, 62, C.pink), text('June Park', 46, C.cream, { x: 166, y: 321 })))];
  }),
  loop('lyricvideo', 5, C.navy, 0.2, () => {
    const B = 8, pulse: Fn = t => 1 - ((t * B) % 1), line_ = (a: number, b: number, bg: string, ...n: Kid[]): [number, Kid] => [a, g({ o: on(a - 1, b + 1) }, full(bg), ...n)];
    return [cuts([line_(0, 0.25, C.pink, ...['round', 'and', 'round'].map((s, i) => g({ x: 200, y: 200, r: t => i * 120 - 60 + t * 400, o: k([i * 0.07, 0], [i * 0.07 + 0.02, 1]) }, text(s, 74, C.cream, { y: -90 }))), circ(t => 34 + pulse(t) * 16, C.yellow, { x: 200, y: 200 })), line_(0.25, 0.5, C.yellow, ...['up', 'up', 'up'].map((s, i) => text(s, 130, [C.navy, C.pink2, C.navy][i], { x: 90 + i * 110, y: k([0.25 + i * 0.07, 480], [0.31 + i * 0.07, 330 - i * 90, 'back']) }))), line_(0.5, 0.75, C.navy, text('falling', 92, C.sky, { x: 200, y: k([0.5, 60], [0.74, 320, 'in']), r: k([0.5, 0], [0.74, 14, 'in']) }), ...rep(8, i => line('M0 0V40', C.navy3, 6, { x: 30 + i * 48, y: t => 380 - ((t * 5 + i * 0.37) % 1) * 420 }))), line_(0.75, 1.1, C.teal, g({ x: 200, y: 180, s: t => 1 + pulse(t) * 0.2 }, path(HEART, C.pink, { s: 3.4 })), text('for you', 88, C.cream, { x: 200, y: 354, s: k([0.75, 0], [0.8, 1, 'back']) }))]), ...rep(12, i => rect(i * 34 + 2, 0, 28, t => 8 + Math.abs(Math.sin(t * 50 + i * 1.7)) * 22, C.white, { y: 0, o: 0.5 }))];
  }),
  loop('outlinefill', 3.6, C.navy, 0.62, () => {
    const L = letters('HOLLOW', 78).list, W = wide('HOLLOW', 78);
    return [...L.map((l, i) => g({ x: 200 + l.x + l.w / 2 - W / 2, y: 232 }, line(l.d, C.yellow, 4, { 'stroke-dasharray': '420 420', 'stroke-dashoffset': k([0.04 + i * 0.03, 420], [0.34 + i * 0.03, 0, 'sine'], [0.9, 0], [1, 420, 'in']) }), g({ clip: path(l.d, '#fff') }, rect(-60, -110, 120, 160, C.yellow, { y: k([0.42 + i * 0.03, 160], [0.62 + i * 0.03, 0, 'io'], [0.8, 0], [0.92, 160, 'io']) }))))];
  }),
  loop('splitflap', 4, C.navy, 0.8, () => {
    const words_ = ['ROME', 'OSLO'], r = random(4), abc = 'ABCDEFGHKLMNPRSTU', cell = (i: number) => { const a = 0.06 + i * 0.05, n = 5 + i, seq = [words_[1][i], ...rep(n, () => abc[Math.floor(r() * abc.length)]), words_[0][i]], step = 0.045, seq2 = [words_[0][i], ...rep(n, () => abc[Math.floor(r() * abc.length)]), words_[1][i]], b = 0.54 + i * 0.03;
      const run = (s: string[], at: number, end: number) => s.flatMap((ch, j) => { const t0 = j ? at + (j - 1) * step : -1, t1 = j < s.length - 1 ? at + j * step : end, G = text(ch, 82, C.yellow, { y: 30 }); return [g({ o: on(j ? t0 : (at > 0.5 ? 2 : -1), t1) }, G)]; });
      return g({ x: 62 + i * 92, y: 200 }, box(84, 124, C.night, { rx: 10 }), g({ clip: box(84, 124, '#fff', { rx: 10 }) }, ...run(seq, a, b), ...run(seq2, b, 1.1), rect(-42, -62, 84, 62, C.navy2, { sy: t => { const s = t < b ? (t - a) / step : (t - b) / step, m = t < b ? n + 1 : n + 1; return s > 0 && s < m ? 1 - (s % 1) : 0; }, y: 0, o: 0.85 })), rect(-42, -2, 84, 4, C.navy), circ(4, C.navy3, { x: -36 }), circ(4, C.navy3, { x: 36 })); };
    return [rect(0, 118, 400, 164, C.navy2), text('Gate 7', 30, C.cream, { x: 200, y: 84 }, 1, 'mono'), ...rep(4, cell), ...rep(8, i => circ(6, t => (Math.floor(t * 8) % 2 === i % 2 ? C.pink : C.navy2), { x: 60 + i * 40, y: 322 }))];
  }),
  loop('textmorph', 4, C.teal, 0.1, () => {
    // Every point of the first outline has somewhere to go in the second.
    const pts = (s: string) => { const L = letters(s, 170), nums = L.list.flatMap(l => { const q: [number, number][] = []; let x = 0, y = 0; for (const m of l.d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) { const v = (m[2].match(/-?[\d.]+/g) ?? []).map(Number); if (m[1] === 'M' && q.length) break; if (m[1] === 'M' || m[1] === 'L') { q.push([v[0], v[1]]); } else if (m[1] === 'Q') { for (const u of [0.33, 0.66, 1]) q.push([(1 - u) ** 2 * x + 2 * u * (1 - u) * v[0] + u * u * v[2], (1 - u) ** 2 * y + 2 * u * (1 - u) * v[1] + u * u * v[3]]); } else if (m[1] === 'C') { for (const u of [0.33, 0.66, 1]) q.push([0, 1].map(d => (1 - u) ** 3 * (d ? y : x) + 3 * u * (1 - u) ** 2 * v[d] + 3 * u * u * (1 - u) * v[2 + d] + u ** 3 * v[4 + d]) as [number, number]); } if (v.length) [x, y] = v.slice(-2); } return [q.map(([a, b]) => [a + l.x + l.w / 2 - L.width / 2, b] as [number, number])]; }); return nums; };
    const even = (q: [number, number][], n: number) => { const c = [...q, q[0]], len = c.map((p, i) => (i ? Math.hypot(p[0] - c[i - 1][0], p[1] - c[i - 1][1]) : 0)), all = len.reduce((a, b) => a + b, 0), out: [number, number][] = []; let i = 1, acc = 0; for (let j = 0; j < n; j++) { const d = (j / n) * all; while (acc + len[i] < d) acc += len[i++]; const f = (d - acc) / (len[i] || 1); out.push([c[i - 1][0] + (c[i][0] - c[i - 1][0]) * f, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * f]); } let s = 0; out.forEach((p, m) => { if (p[0] + p[1] < out[s][0] + out[s][1]) s = m; }); return [...out.slice(s), ...out.slice(0, s)]; };
    const A = pts('sun').map(q => even(q, 56)), B = pts('fly').map(q => even(q, 56)), u = k([0.22, 0], [0.46, 1, 'io'], [0.72, 1], [0.96, 0, 'io']);
    return [g({ x: 200, y: 240 }, ...A.map((q, i) => path(t => 'M' + q.map((p, j) => `${lerp(p[0], B[i][j][0], u(t)).toFixed(1)} ${lerp(p[1], B[i][j][1], u(t)).toFixed(1)}`).join('L') + 'Z', C.cream)))];
  }),
  loop('textonpath', 5, C.yellow, 0.1, () => {
    const s = 'around the bend  ', L = letters(s + s, 40), T = trace(curve(80, u => [-160 + u * 720, 210 + Math.sin(u * TAU * 1.5) * 92])), half = L.list[s.length].x, at = (d: number) => { const u = clamp(d / T.len), a = T.at(u), b = T.at(Math.min(1, u + 0.004)), c = T.at(Math.max(0, u - 0.004)); return [a[0], a[1], (Math.atan2(b[1] - c[1], b[0] - c[0]) * 180) / Math.PI]; };
    return [line(T.d, C.orange, 58), ...L.list.filter(l => l.ch !== ' ').map(l => { const d: Fn = t => l.x + l.w / 2 + 60 + t * half; return g({ x: t => at(d(t))[0], y: t => at(d(t))[1], r: t => at(d(t))[2] }, path(l.d, C.navy, { y: 13 })); })];
  }),
  loop('titlecard', 4, C.pink, 0.55, () => {
    const o = k([0.1, 0], [0.22, 1, 'expo'], [0.84, 1], [0.94, 0, 'in']);
    return [full(C.pink), circ(t => 150 * o(t), C.yellow, { x: 200, y: 190 }), ...rep(3, i => rect(-60, 0, 520, 14, C.navy, { y: 300 + i * 26, x: t => (1 - o(t)) * (i % 2 ? 560 : -560) })), g({ clip: rect(0, 70, 400, 92, '#fff') }, text('The Big', 74, C.navy, { x: 200, y: k([0.18, 260], [0.3, 148, 'out'], [0.8, 148], [0.88, 40, 'in']) })), g({ clip: rect(0, 164, 400, 100, '#fff') }, text('Picnic', 108, C.navy, { x: 200, y: k([0.24, 380], [0.38, 244, 'out'], [0.82, 244], [0.9, 120, 'in']) }))];
  }),
  loop('trackinganim', 4.4, C.navy, 0.6, () => {
    const s = 'ORBIT', L = letters(s, 62).list, W = wide(s, 62), sp = k([0.06, 0], [0.8, 19, 'out'], [0.92, 19]), o = show(0.02, 0.96);
    return [...rep(18, i => circ(1.5 + (i % 3), C.navy3, { x: (i * 83) % 400, y: (i * 137) % 400 })), ...L.map((l, i) => path(l.d, C.cream, { x: t => 200 + l.x + l.w / 2 - W / 2 + (i - 2) * sp(t), y: 222, o })), ...[-1, 1].map(q => line('M0 0V-22M0 -11H-30M-22 -19L-30 -11L-22 -3', C.pink, 5, { sx: -q, x: t => 200 + q * (W / 2 + 14 + sp(t) * 2), y: 280, o }))];
  }),
  loop('variablefont', 3.6, C.cream, 0.5, () => {
        // Weight is a stroke that swells around the same skeleton, one letter after another.
    const L = letters('flex', 150, 14, 'light'), w = (i: number) => osc(0.5, 0.5, 1, -i * 0.13);
    return [...rep(4, i => { const l = L.list[i], f = w(i); return g({ x: 200 + l.x + l.w / 2 - L.width / 2, y: 236, sx: t => 0.92 + f(t) * 0.16 }, path(l.d, C.navy, { stroke: C.navy, 'stroke-width': t => 0.5 + f(t) * 17, 'stroke-linejoin': 'round' })); }), rect(80, 322, 240, 8, C.navy, { rx: 4, o: 0.25 }), circ(17, C.pink, { x: t => 80 + w(1.5)(t) * 240, y: 326 }), text('thin', 24, C.navy, { x: 48, y: 334 }, 0, 'light'), text('fat', 24, C.navy, { x: 354, y: 334 }, 0, 'heavy')];
  }),
  loop('wordpop', 2.2, C.teal, 0.36, () => {
    const s = k([0.12, 0], [0.24, 1.28, 'out'], [0.34, 0.93], [0.42, 1], [0.84, 1], [0.94, 0, 'in']);
    return [...rep(12, i => g({ x: 200, y: 200, r: i * 30 }, box(12, 44, i % 2 ? C.yellow : C.cream, { rx: 6, y: k([0.14, -60], [0.38, -178, 'out']), o: k([0.14, 0], [0.15, 1], [0.28, 1], [0.38, 0]) }))), g({ x: 200, y: 200, s, r: -5 }, text('Pop!', 150, C.navy, { x: 6, y: 58 }), text('Pop!', 150, C.yellow, { y: 50 }))];
  }),
  loop('textscramble', 3, C.night, 0.8, () => {
    const word = 'ACCESS', r = random(21), abc = 'XZK7#4&%N9WR', W = 52;
    return [...[...word].flatMap((ch, i) => { const end = 0.2 + i * 0.09, step = 0.035, x = 70 + i * W, n = Math.ceil(end / step); return [...rep(n, j => text(abc[Math.floor(r() * abc.length)], 74, C.teal, { x, y: 220, o: on(j * step, Math.min(end, (j + 1) * step)) }, 0, 'mono')), text(ch, 74, C.yellow, { x, y: 220, o: on(end, 0.95), s: k([end, 1.25], [end + 0.05, 1, 'out']) }, 0, 'mono'), text(abc[(i * 5) % abc.length], 74, C.teal, { x, y: 220, o: on(0.95, 1.1) }, 0, 'mono'), rect(x - 21, 240, 42, 6, t => (t >= end && t < 0.95 ? C.yellow : C.navy2), { rx: 3 })]; }), box(86, 34, C.navy2, { x: 200, y: 312, rx: 17 }), circ(8, t => (t > 0.66 && t < 0.95 ? C.yellow : C.pink), { x: 200, y: 312, o: osc(0.75, 0.25, 8) })];
  }),
  loop('typebounce', 3, C.orange, 0.5, () => [rect(-60, 262, 520, 200, C.navy), g({ x: 200, y: 262 }, spell('BOING', 100, C.cream, i => { const a = 0.04 + i * 0.06; return { y: k([a, -330], [a + 0.13, 0, 'in'], [a + 0.2, -66, 'out'], [a + 0.27, 0, 'in'], [a + 0.31, -20, 'out'], [a + 0.35, 0, 'in'], [0.86, 0], [0.97, 240, 'in']), sy: k([a + 0.12, 1.1], [a + 0.135, 0.62], [a + 0.18, 1.08], [a + 0.268, 1], [a + 0.28, 0.8], [a + 0.32, 1]), sx: k([a + 0.12, 0.95], [a + 0.135, 1.25], [a + 0.18, 0.96], [a + 0.268, 1], [a + 0.28, 1.12], [a + 0.32, 1]) }; })), rect(-60, 264, 520, 200, C.navy)]),
  loop('letterspin', 3.2, C.pink, 0.1, () => {
    const w = 'FLIP', w2 = 'FLOP', at = (a: number) => [k([a, 1], [a + 0.05, 0.02, 'in'], [a + 0.1, 1, 'out']), a + 0.05] as const;
    return [...[...w].map((ch, i) => { const a = at(0.12 + i * 0.07), b = at(0.6 + i * 0.07), sx: Fn = t => (t < 0.5 ? a[0](t) : b[0](t)), back = on(a[1], b[1]); return g({ x: 65 + i * 90, y: 200, sx }, box(80, 122, C.cream, { rx: 14, o: t => 1 - back(t) }), text(ch, 86, C.navy, { y: 32, o: t => 1 - back(t) }), box(80, 122, C.navy, { rx: 14, o: back }), text(w2[i], 86, C.yellow, { y: 32, o: back })); })];
  }),
  loop('trackingout', 5, C.night, 0.6, () => {
    const s = 'ECLIPSE', L = letters(s, 44).list, W = wide(s, 44), sp = k([0, 0], [0.88, 9, 'lin']), o = k([0.06, 0], [0.26, 1], [0.76, 1], [0.92, 0]);
    return [circ(94, C.orange, { x: 200, y: 200, blur: 26, o: t => o(t) * 0.8 }), circ(80, C.night, { x: 200, y: 200, s: k([0, 0.96], [1, 1.12, 'lin']) }), g({ x: 200, y: 216, s: k([0, 0.86], [0.92, 1.12, 'lin']), o }, ...L.map((l, i) => path(l.d, C.cream, { x: t => l.x + l.w / 2 - W / 2 + (i - 3) * sp(t) })))];
  }),
  loop('stomp', 2.8, C.navy, 0.05, () => {
    const F: [string, string, string, number][] = [['ONE', C.yellow, C.navy, 150], ['more', C.pink, C.cream, 130], ['', C.teal, C.navy, 0], ['TIME', C.navy, C.yellow, 136], ['go', C.orange, C.cream, 230], ['', C.sky, C.pink, 0], ['GO', C.cream, C.pink2, 210], ['now', C.navy, C.teal, 180]];
    return [cuts(F.map(([s, bg, c, z], i) => [i / 8, g({}, full(bg), g({ x: 200, y: 200, s: k([i / 8, 1.5], [i / 8 + 0.03, 1, 'out'], [i / 8 + 0.125, 1.04]), r: k([i / 8, i % 2 ? 8 : -8], [i / 8 + 0.03, 0, 'out']) }, s ? text(s, z, c, { y: z * 0.36 }) : i === 2 ? path('M-150 -10V60H-40L-20 40H150Q160 0 90 -10L20 -80H-60L-80 -20Z', c) : star(5, 160, 76, c)))])), ...rep(8, i => circ(i / 8 % 0.25 ? 7 : 10, C.white, { x: 60 + i * 40, y: 372, s: k([i / 8, 1.9], [i / 8 + 0.1, 1, 'out']), o: t => (t >= i / 8 ? 1 : 0.4) }))];
  }),
  loop('typestretch', 3, C.yellow, 0.3, () => {
    const u = k([0.1, 1], [0.3, 2.5, 'io'], [0.38, 0.7, 'out'], [0.46, 1.2], [0.54, 0.95], [0.62, 1]), L = letters('RUBBER', 80).list, W = wide('RUBBER', 80);
    return [g({ x: 30, y: 240 }, g({ sy: u }, ...L.map(l => path(l.d, C.pink2, { x: (l.x + l.w / 2) * (340 / W), s: 340 / W })))), rect(-60, 240, 520, 200, C.navy), g({ x: 200, y: t => 240 - 60 * u(t) * (340 / W) - 6 }, ...[-90, 90].map(x => g({ x }, circ(17, C.skin), line('M0 -8V-60', C.navy, 15, { y: -4 }))))];
  }),
  loop('textmask', 5, C.navy, 0.3, () => [g({ clip: g({}, text('SEA', 164, '#fff', { x: 200, y: 258 })) }, rect(0, 60, 400, 280, C.sky), circ(34, C.yellow, { x: 300, y: 140 }), ...[[200, C.teal, 14, 1], [232, C.white, 10, -1], [246, C.navy3, 14, 1]].map(([y, c, a, d]) => path(t => 'M-20 420' + rep(17, i => `L${i * 28 - 20} ${((y as number) + Math.sin(i * 0.9 + t * TAU * 2 * (d as number)) * (a as number)).toFixed(1)}`).join('') + 'L460 420Z', c as string)), g({ x: k([0, -60], [1, 460, 'lin']), y: t => 206 + Math.sin(t * TAU * 4) * 5 }, path('M-34 0H34L22 18H-22Z', C.pink), path('M0 -4V-56L30 -4Z', C.cream)))]),
  loop('trackmatte', 5, C.navy, 0.8, () => {
    // Layer one is the shape, layer two is the picture. Together, only the overlap shows.
    const u = k([0.24, 0], [0.42, 1, 'io'], [0.86, 1], [0.98, 0, 'io']), pic = () => g({}, rect(-90, -80, 180, 160, C.pink), ...rep(7, i => rect(-90 + i * 30, -80, 14, 160, C.yellow, { kx: -20 })), circ(34, C.teal, { x: 20, y: 0 }));
    const lay = (dx: number, dy: number, n: Kid, c: string) => g({ x: t => 200 + dx * (1 - u(t)), y: t => 200 + dy * (1 - u(t)) }, box(188, 168, c, { rx: 10, o: t => 1 - u(t) * 0.9 }), n);
    return [lay(60, 84, g({ o: t => 1 - u(t) }, pic()), C.navy3), lay(-60, -84, text('A', 170, C.white, { y: 58, o: t => 1 - u(t) }), C.navy2), g({ x: 200, y: 200, s: k([0.4, 1], [0.5, 1.5, 'back'], [0.86, 1.5], [0.92, 1]), o: k([0.36, 0], [0.42, 1], [0.88, 1], [0.92, 0]) }, g({ clip: text('A', 170, '#fff', { y: 58 }) }, g({ x: t => Math.sin(t * TAU * 2) * 24 }, pic(), rect(-150, -80, 62, 160, C.orange), rect(88, -80, 62, 160, C.orange))))];
  }),
  loop('textdissolve', 4, C.cream, 0.5, () => {
    const r = random(6); const u = (x: number) => 0.24 + (x / 400) * 0.3;
    const grains = rep(120, i => { const x = 40 + r() * 320, y = 130 + r() * 100, a = u(x); return box(7, 7, C.navy, { x: k([a, x], [a + 0.3, x + 50 + r() * 110, 'quadIn']), y: k([a, y], [a + 0.3, y - 40 - r() * 120, 'quadIn']), r: k([a, 0], [a + 0.3, 200]), s: k([a - 0.001, 0], [a, 1], [a + 0.12, 1], [a + 0.3, 0]) }); });
    return [g({ clip: rect(0, 0, 420, 400, '#fff', { x: t => (t < 0.9 ? clamp((t - 0.24) / 0.3) * 420 : 0) }), o: k([0.9, 1], [0.901, 0], [0.99, 1]) }, text('DUST', 118, C.navy, { x: 200, y: 232 })), ...grains];
  }),
  loop('handwriting', 4, C.cream, 0.7, () => {
    const T = trace([[52, 150], [66, 120], [92, 112], [92, 140], [74, 200], [60, 246], [78, 216], [104, 180], [124, 184], [116, 222], [112, 242], [132, 240], [152, 214], [172, 192], [168, 180], [148, 200], [150, 236], [174, 238], [204, 190], [232, 116], [226, 96], [206, 130], [194, 210], [204, 242], [230, 226], [260, 150], [274, 98], [260, 94], [244, 150], [238, 222], [252, 244], [276, 226], [292, 190], [314, 182], [324, 204], [312, 240], [288, 238], [286, 206], [306, 184], [340, 192], [362, 178]]), u = k([0.08, 0], [0.66, 1, 'lin'], [0.94, 1]), smooth = 'M' + (() => { const q = rep(61, i => T.at(i / 60)); return q.map((p, i) => (i ? `${((p[0] + q[Math.min(60, i + 1)][0]) / 2).toFixed(1)} ${((p[1] + q[Math.min(60, i + 1)][1]) / 2).toFixed(1)}` : `${p[0]} ${p[1]}`)).join('L'); })(), S = trace(smooth.slice(1).split('L').map(p => p.split(' ').map(Number) as [number, number]));
    return [...rep(3, i => line(`M30 ${250 + i * 60}H370`, C.cream2, 4)), drawn(S, u, C.navy, 13, { o: k([0.94, 1], [0.99, 0]) }), g({ x: t => S.at(clamp(u(t)))[0], y: t => S.at(clamp(u(t)))[1], r: 34, o: k([0.02, 0], [0.06, 1], [0.7, 1], [0.76, 0]) }, path('M0 4L-12 -30H12Z', C.navy), rect(-12, -150, 24, 122, C.pink, { rx: 5 }), rect(-12, -56, 24, 14, C.yellow))];
  }),
  loop('neontype', 4, C.night, 0.7, () => {
    const r = random(13), fl = rep(40, () => r()), glow: Fn = t => { if (t < 0.08) return 0.12; if (t < 0.34) return fl[Math.floor(t * 90) % 40] > 0.52 ? 1 : 0.12; if (t > 0.7 && t < 0.74) return 0.3; if (t > 0.95) return 0.12; return 0.92 + Math.sin(t * 160) * 0.08; }, tube = (s: string, c: string, z: number, y: number, o: Fn) => g({ x: 200, y }, outline(s, z, C.navy2, 9), g({ o }, outline(s, z, c, 20, { blur: 14 }), outline(s, z, c, 8), outline(s, z, C.white, 2.5)));
    return [...rep(6, i => rect(0, i * 70, 400, 4, C.navy, { o: 0.7 })), ...rep(24, i => rect((i % 6) * 70 + (Math.floor(i / 6) % 2) * 35, Math.floor(i / 6) * 70 + 70, 4, 70, C.navy, { o: 0.7 })), tube('open', C.pink, 110, 190, glow), tube('late', C.yellow, 90, 300, t => (t < 0.4 || t > 0.95 ? 0.12 : 1)), ...[100, 300].map(x => line('M0 0V-90', C.navy2, 5, { x, y: 90 }))];
  }),
  loop('chrometype', 3.6, C.navy, 0.4, () => {
    const band = (c: string, y: number, h: number) => rect(-60, y, 520, h, c), T = (p: Props = {}) => text('TURBO', 94, '#fff', { x: 200, y: 236, ...p });
    return [...rep(9, i => line(`M200 250L${-340 + i * 135} 420`, C.pink2, 4)), ...rep(4, i => line('M-20 0H420', C.pink2, 4, { y: t => 262 + ((i + (t * 4) % 1) / 4) ** 2 * 150 })), rect(-60, -60, 520, 310, C.navy), text('TURBO', 94, C.pink, { x: 204, y: 243 }), g({ clip: T() }, band(C.sky, 150, 26), band(C.white, 172, 14), band(C.navy3, 198, 8), band(C.teal, 186, 14), band(C.navy2, 204, 10), band(C.cream2, 212, 12), band(C.white, 222, 30), rect(0, 120, 36, 160, C.white, { x: k([0.2, -80], [0.55, 450, 'sine'], [0.56, -80]), kx: -24, o: 0.9 })), outline('TURBO', 94, C.white, 3, { x: 200, y: 236 }), star(4, 40, 7, C.white, { x: 330, y: 160, s: k([0.42, 0], [0.5, 1.2, 'out'], [0.62, 0]), r: t => t * 200 }), star(4, 30, 6, C.white, { x: 70, y: 220, s: k([0.24, 0], [0.31, 1, 'out'], [0.42, 0]) })];
  }),
  loop('retrotitle', 4, C.orange, 0.5, () => {
    const cs = [C.navy, C.pink2, C.pink, C.yellow, C.cream], u = k([0.04, 0], [0.34, 1, 'io'], [0.84, 1], [0.98, 0, 'io']);
    return [...cs.map((c, i) => { const r = 210 - i * 32; const P = trace([...curve(20, v => [200 - Math.cos(v * Math.PI) * r, 330 - Math.sin(v * Math.PI) * r])]); return drawn(P, t => clamp(u(t) * 1.4 - i * 0.08), c, 26, { 'stroke-linecap': 'butt' }); }), rect(-60, 330, 520, 130, C.navy), g({ clip: rect(0, 336, 400, 80, '#fff') }, text('1974', 62, C.yellow, { x: 200, y: k([0.3, 460], [0.44, 388, 'back'], [0.84, 388], [0.92, 460, 'in']) })), circ(k([0.24, 0], [0.4, 42, 'back'], [0.84, 42], [0.94, 0]), C.cream, { x: 200, y: 288 })];
  }),
  loop('opentype', 6, C.orange, 0.2, () => {
    // Cut paper, a few bold bars, and names that share the frame with them.
    const bars = (a: number, ...B: [number, number, number, number, number][]) => B.map(([x, y, w, h, r], i) => rect(0, 0, w, h, C.navy, { x: k([a + i * 0.02, r < 0 ? -420 : x], [a + 0.08 + i * 0.02, x, 'out']), y: k([a + i * 0.02, r < 0 ? y : -420], [a + 0.08 + i * 0.02, y, 'out']), r: Math.abs(r) - 3 })), name = (a: number, x: number, y: number, s: string, c: string) => text(s, 46, c, { x, y, o: k([a, 0], [a + 0.01, 1]) });
    return [cuts([[0, g({}, full(C.orange), ...bars(0, [40, -10, 46, 260, 1], [120, -10, 40, 180, 4], [190, -10, 52, 300, 2], [280, -10, 44, 130, 5]), name(0.12, 260, 356, 'Rae Holt', C.cream))], [0.27, g({}, full(C.yellow), ...bars(0.27, [-20, 60, 260, 44, -4], [-20, 150, 340, 40, -2], [-20, 236, 180, 48, -5]), name(0.38, 282, 288, 'music', C.pink2), name(0.4, 270, 340, 'Jo Fern', C.pink2))], [0.52, g({}, full(C.pink), ...rep(5, i => path('M0 0L46 -190L78 -186L50 6Z', C.navy, { x: 200, y: 210, r: i * 72, s: k([0.52 + i * 0.03, 0], [0.6 + i * 0.03, 0.95, 'out']) })), circ(k([0.68, 0], [0.74, 48, 'back']), C.cream, { x: 200, y: 210 }))], [0.76, g({}, full(C.navy), ...rep(5, i => rect(-20, 40 + i * 70, k([0.76 + i * 0.02, 0], [0.84 + i * 0.02, 60 + ((i * 97) % 120), 'out']), 26, C.orange)), text('The', 60, C.cream, { x: 262, y: 170, o: on(0.84, 1.1) }), text('Climb', 92, C.cream, { x: 262, y: 262, o: on(0.87, 1.1) }))]])];
  }),
  loop('endcrawl', 6, C.night, 0.4, () => {
    // Names climb on the right while a blooper plays on the left.
    const N = ['Ivy Cole', 'Sam Orr', 'Lena Fox', 'Max Tull', 'Nia Reyes', 'Per Lund'], trip: Fn = k([0.3, 0], [0.4, 80, 'in'], [0.62, 80], [0.72, 0, 'io']);
    return [g({ x: 14, y: 110, clip: rect(0, 0, 196, 176, '#fff', { rx: 10 }) }, rect(0, 0, 196, 176, C.sky), rect(0, 140, 196, 40, C.teal), oval(20, 6, C.yellow, { x: 116, y: 148 }), g({ x: k([0, 20], [0.3, 108, 'lin'], [0.4, 122], [0.62, 122], [0.72, 110], [1, 220, 'lin']), y: 150, r: trip }, person({ s: 0.8 }, { armL: t => -30 - trip(t), armR: t => 30 + trip(t), legL: t => (t < 0.3 || t > 0.72 ? Math.sin(t * 60) * 24 : -20), legR: t => (t < 0.3 || t > 0.72 ? -Math.sin(t * 60) * 24 : 30) }, { top: C.pink })), ...rep(3, i => star(5, 10, 5, C.yellow, { x: 170 - i * 20, y: 90 - (i % 2) * 14, o: during(0.4, 0.62, 0.03), r: t => t * 700 }))), g({ clip: rect(214, 0, 190, 400, '#fff') }, g({ y: t => -t * 6 * 74 }, ...rep(12, i => g({ x: 306, y: 50 + i * 74 }, text(['Grip', 'Gaffer', 'Props', 'Hair', 'Score', 'Runner'][i % 6], 16, C.yellow, {}, 1, 'body'), text(N[i % 6], 30, C.cream, { y: 30 }))))), rect(214, 0, 190, 30, C.night, { o: 0.8 }), rect(214, 370, 190, 30, C.night, { o: 0.8 })];
  }),
  loop('subtitlestyle', 6, C.navy, 0.2, () => {
    const s = 'Did you hear that?', mouth = talking(0.05, 0.92), base = (n: Kid, a: number, b: number) => g({ x: 200, y: 344, o: on(a, b) }, n), W = wide(s, 32, 0, 'body');
    return [full(C.navy2), portrait({ x: 200, y: 330, s: 1.5 }, { top: C.pink, mouth, open: 1.2 }), rect(0, 290, 400, 120, C.teal), base(text(s, 32, C.white, {}, 0, 'body'), -1, 0.25), base(g({}, box(W + 28, 52, C.night, { y: -11, rx: 6, o: 0.85 }), text(s, 32, C.white, {}, 0, 'body')), 0.25, 0.5), base(g({}, outline(s, 32, C.navy, 9, {}, 0, 'body'), text(s, 32, C.yellow, {}, 0, 'body')), 0.5, 0.75), base(g({}, box(W + 28, 52, C.yellow, { y: -11, rx: 26 }), text(s, 32, C.navy, {}, 0, 'body')), 0.75, 1.1), ...rep(4, i => circ(6, t => (Math.min(3, Math.floor(t * 4)) === i ? C.white : C.navy2), { x: 164 + i * 24, y: 386 }))];
  }),
  loop('karaoke', 4.4, C.pink2, 0.4, () => {
    const L = ['sing it', 'with me'], span: [number, number][] = [[0.08, 0.44], [0.5, 0.88]], z = 84;
    return [...rep(7, i => circ(14 + (i % 3) * 10, C.pink, { x: (i * 67 + 20) % 400, y: t => 420 - ((t + i / 7) % 1) * 460, o: 0.5 })), ...L.flatMap((s, i) => { const W = wide(s, z), y = 180 + i * 110, x0 = 200 - W / 2; return [text(s, z, C.cream, { x: 200, y }), g({ clip: rect(0, y - 90, W + 20, 120, '#fff', { x: k([span[i][0], x0 - 10 - W - 20], [span[i][1], x0 - 10, 'lin'], [0.95, x0 - 10], [0.99, x0 - 10 - W - 20]) }) }, text(s, z, C.yellow, { x: 200, y }))]; }), circ(13, C.white, { x: t => { const i = t < 0.47 ? 0 : 1, [a, b] = span[i], W = wide(L[i], z); return 200 - W / 2 + clamp((t - a) / (b - a)) * W; }, y: t => (t < 0.47 ? 92 : 202) - Math.abs(Math.sin(t * 34)) * 26 })];
  }),
  loop('emojicaption', 4, C.sky, 0.4, () => {
    const T = [0.05, 0.36, 0.67], end = 0.96, E: Kid[] = [g({}, path('M-30 34Q-54 0 -20 -26Q-18 -8 -6 -4Q-12 -40 14 -58Q12 -30 32 -14Q50 10 30 34Q0 54 -30 34Z', C.orange), path('M-14 36Q-24 14 0 -8Q22 14 14 36Q0 44 -14 36Z', C.yellow)), g({}, circ(44, C.yellow), path('M-26 -10Q-18 -24 -10 -10M10 -10Q18 -24 26 -10', 'none', { stroke: C.navy, 'stroke-width': 7 }), path('M-26 6H26Q20 34 0 34T-26 6Z', C.navy), path('M34 -6Q50 14 38 20T34 -6Z', C.sky)), g({}, path('M-10 -46L30 -6L-44 44Z', C.yellow), path('M-24 -16L6 14L-10 24L-32 2Z', C.pink), ...rep(5, i => circ(6, [C.pink, C.teal, C.orange, C.navy, C.pink][i], { x: 18 + i * 9, y: -50 + ((i * 23) % 44) })))];
    return [portrait({ x: 200, y: 290, s: 1.15 }, { top: C.teal, mouth: talking(0, end) }), rect(-60, 262, 520, 200, C.navy), ...['too hot', 'so funny', 'party'].map((s, i) => g({ o: on(T[i], T[i + 1] ?? end) }, text(s, 66, C.cream, { x: 200, y: 344, s: k([T[i], 0.6], [T[i] + 0.05, 1, 'back']) }), g({ x: [326, 74, 326][i], y: 226, s: k([T[i] + 0.06, 0], [T[i] + 0.13, 1.25, 'back']), r: t => Math.sin(t * 50) * 9 }, E[i])))];
  }),
  loop('keywordemphasis', 4, C.cream, 0.6, () => {
    const a = 0.24, b = 0.58, m = (s: number) => k([s, 0], [s + 0.07, 1, 'back'], [0.92, 1], [0.98, 0]), fz = 40;
    return [text('Never skip', fz, C.navy, { x: 200, y: 96 }, 0, 'body'), g({ x: 200, y: 180 }, text('the hook', 44, C.navy, { y: 6, o: t => 1 - clamp(m(a)(t) * 3) }, 0, 'body'), text('the hook', 72, C.pink2, { y: 18, s: t => 0.5 + m(a)(t) * 0.5, o: t => clamp(m(a)(t) * 3) })), text('or they will', fz, C.navy, { x: 200, y: 264 }, 0, 'body'), g({ x: 200, y: 336 }, text('leave', 44, C.navy, { y: 6, o: t => 1 - clamp(m(b)(t) * 3) }, 0, 'body'), g({ o: t => clamp(m(b)(t) * 3), s: t => 0.5 + m(b)(t) * 0.5, r: -3 }, box(230, 88, C.navy, { y: -10, rx: 12 }), text('leave', 84, C.yellow, { y: 18 })))];
  }),
  loop('textbehind', 4, C.orange, 0.3, () => [full(C.orange), circ(120, C.yellow, { x: 200, y: 170 }), text('PEAK', 122, C.cream, { x: k([0, 212], [0.5, 188, 'sine'], [1, 212, 'sine']), y: 210 }), path('M-60 460V330L60 240L120 280L210 196L300 290L350 262L460 340V460Z', C.navy2), g({ x: 210, y: 208, s: 1.12 }, person({}, { armR: osc(150, 14, 2), armL: -30, legL: -10, legR: 12 }, { top: C.pink })), path('M160 230L210 196L262 250Q210 234 160 230Z', C.white)]),
  loop('trackedtext', 4, C.sky, 0.3, () => {
    const x: Fn = k([0, -120], [1, 520, 'lin']), y: Fn = t => 300 + Math.sin(t * TAU * 5) * 5, r: Fn = t => Math.sin(t * TAU * 5 + 1) * 3;
    return [full(C.sky), ...rep(5, i => tree({ x: 30 + i * 90, y: 252, s: 0.9 }, C.teal)), rect(-60, 250, 520, 220, C.navy2), ...rep(5, i => rect(20 + i * 90, 336, 50, 8, C.yellow, { rx: 4 })), g({ x, y, r }, path('M-80 0V-34H-52L-26 -66H34L58 -34H84V0Z', C.pink), path('M-40 -36L-20 -58H2V-36Z', C.cream), path('M10 -58H30L46 -36H10Z', C.cream), ...[-48, 50].map(q => g({ x: q }, circ(19, C.navy), circ(8, C.cream))), line('M0 -66V-106', C.navy, 5), g({ y: -132 }, box(150, 58, C.yellow, { rx: 12 }), text('my car', 40, C.navy, { y: 14 })), ...[[-86, -72], [92, -72], [-86, 22], [92, 22]].map(([a, b]) => line('M-9 0H9M0 -9V9', C.white, 4, { x: a, y: b })))];
  }),
  loop('textonscreen', 4.4, C.cream, 0.6, () => {
    const o = show(-1, 0.98), lab = (i: number, d: string, len: number, x: number, y: number, s: string, sx: number, sy: number) => { const a = 0.08 + i * 0.16; return [circ(k([a, 0], [a + 0.06, 9, 'back']), C.pink, { x: sx, y: sy }), line(d, C.pink, 5, { 'stroke-dasharray': `${len} 500`, 'stroke-dashoffset': k([a + 0.04, len + 1], [a + 0.14, 0, 'io']), o: k([a + 0.04, 0], [a + 0.045, 1]) }), text(s, 27, C.navy, { x, y, o: k([a + 0.12, 0], [a + 0.18, 1]) }, 0, 'body')]; };
    return [g({ x: 200, y: 214, r: osc(0, 3, 1) }, path('M-104 40Q-116 -78 0 -88T104 40', 'none', { stroke: C.navy, 'stroke-width': 18 }), ...[-1, 1].map(q => g({ x: q * 100, y: 52 }, box(46, 92, C.orange, { rx: 20 }), box(22, 76, C.navy2, { x: -q * 22, rx: 10 })))), g({ o }, ...lab(0, 'M200 124V74H250', 101, 322, 84, 'Soft band', 200, 124), ...lab(1, 'M100 270V336H130', 97, 196, 346, 'Big bass', 100, 270), ...lab(2, 'M306 262V300H322', 55, 340, 334, 'Mute', 306, 262))];
  }),
  loop('counterup', 3.6, C.yellow, 0.7, () => {
    const u = k([0.06, 0], [0.56, 87, 'out'], [0.94, 87], [0.99, 0]), dig = (x: number, f: (n: number) => number) => g({ x, y: 208, clip: rect(-62, -132, 124, 160, '#fff') }, g({ y: t => -f(u(t)) * 170 }, ...rep(10, i => text(String(i), 170, C.navy, { y: i * 170 }))));
    return [dig(92, n => { const q = Math.floor(n / 10), r = (n % 10) - 9; return q + (r > 0 ? r : 0); }), dig(206, n => { const w = Math.min(n, 87); return w >= 86.9 ? 7 : w % 10 > 9 ? 9 : w % 10; }), text('%', 88, C.pink2, { x: 334, y: 198, s: k([0.5, 0], [0.62, 1, 'back'], [0.94, 1], [0.99, 0]) }), rect(40, 250, 320, 22, C.orange, { rx: 11 }), rect(40, 250, t => Math.max(1, u(t) * 3.2), 22, C.navy, { rx: 11 }), text('watch on mute', 40, C.navy, { x: 200, y: 332, o: k([0.4, 0], [0.5, 1], [0.94, 1], [0.99, 0]) }, 0, 'body')];
  }),
  loop('quotecard', 5, C.teal, 0.7, () => {
    const o = show(-1, 0.98), row = (s: string, y: number, a: number, f: string = C.navy) => g({ clip: rect(0, y - 52, 400, 66, '#fff') }, text(s, 54, f, { x: 200, y: k([a, y + 70], [a + 0.12, y, 'out']) })), Q = 'M0 0C-4 -40 18 -62 44 -66V-46C30 -42 26 -34 26 -26H44V14H0ZM60 0C56 -40 78 -62 104 -66V-46C90 -42 86 -34 86 -26H104V14H60Z';
    return [g({ o }, path(Q, C.yellow, { x: 46, y: 104, s: k([0.02, 0], [0.12, 1.1, 'back']) }), row('Done beats', 178, 0.14), row('perfect.', 240, 0.26, C.cream), g({ x: 354, y: 268, r: 180, s: k([0.42, 0], [0.52, 1.1, 'back']) }, path(Q, C.yellow, { y: 0 })), rect(48, 365, k([0.5, 0], [0.62, 60, 'out']), 6, C.navy, { rx: 3 }), text('Everyone, eventually', 25, C.navy, { x: 244, y: 376, o: k([0.6, 0], [0.7, 1]) }, 0, 'body'))];
  }),
  loop('chaptertitle', 4.4, C.navy, 0.5, () => {
    const u = k([0.06, -420], [0.2, 0, 'expo'], [0.8, 0], [0.94, 420, 'in']), o = show(0.18, 0.86);
    return [forest(), g({ x: u }, full(C.navy)), g({ x: u, o }, text('2', 330, C.navy2, { x: 200, y: 310 })), g({ o }, text('Chapter two', 30, C.yellow, { x: 200, y: 166 }, 1, 'body'), text('The Woods', 60, C.cream, { x: 200, y: k([0.2, 256], [0.32, 236, 'out']) })), ...rep(5, i => box(i === 1 ? 46 : 22, 10, i === 1 ? C.pink : C.navy3, { x: [118, 162, 206, 238, 270][i], y: 344, rx: 5, o }))];
  }),
  loop('interstitial', 5, C.navy, 0.44, () => [cuts([[0, day(buddy(C.orange, { x: 330, y: 340, s: 0.9 }))], [0.32, g({}, full(C.navy), rect(40, 118, 320, 164, 'none', { rx: 12, stroke: C.cream, 'stroke-width': 5 }), text('Nine pies', 56, C.cream, { x: 200, y: 192 }), text('later', 56, C.yellow, { x: 200, y: 250 }), star(4, 16, 6, C.cream, { x: 40, y: 118 }), star(4, 16, 6, C.cream, { x: 360, y: 282 }))], [0.64, day(g({ x: 316, y: 340 }, buddy(C.orange, { s: 1, sx: 1.9, sy: 1.25 }), ...rep(3, i => oval(26, 7, C.cream, { x: -104, y: -4 - i * 10 }))))]])]),
  loop('locationtitle', 5, C.navy, 0.6, () => {
    const type = (s: string, x: number, y: number, z: number, a: number, step: number, c: string) => letters(s, z, 0, 'mono').list.map((l, i) => l.ch === ' ' ? null : path(l.d, c, { x: x + l.x + l.w / 2, y, o: on(a + i * step, 0.94) }));
    return [city(), g({ x: k([0, 380], [1, 40, 'lin']), y: 104 }, circ(20, C.navy3), circ(26, C.navy3, { x: 24, y: -6 }), circ(18, C.navy3, { x: 48 })), rect(0, 268, 400, 140, C.night, { o: 0.9 }), ...type('LISBON', 26, 330, 54, 0.12, 0.035, C.yellow), ...type('Tuesday, 5:42 am', 28, 368, 27, 0.4, 0.018, C.cream), rect(0, 0, 14, 46, C.pink, { x: k([0.12, 28], [0.33, 224, 'lin']), y: 288, o: t => (t < 0.36 ? 1 : (t * 14) % 1 < 0.5 && t < 0.94 ? 1 : 0) })];
  }),
  loop('tickertape', 6, C.teal, 0.2, () => {
    const s = 'Cat elected mayor   +   Rain on Sunday   +   ', z = 34, W = letters(s + '.', z, 0, 'body').list[s.length].x, L = letters(s + s + s, z, 0, 'body').list;
    return [rect(-60, -60, 520, 400, C.sky), rect(240, 50, 130, 160, C.navy2, { rx: 10 }), g({ x: 305, y: 176 }, circ(40, C.orange, { y: -30 }), path('M-38 -46L-34 -92L-8 -66ZM38 -46L34 -92L8 -66Z', C.orange), eyes(30, 5, C.navy, { y: -34 }), path('M-6 -22H6L0 -14Z', C.pink)), portrait({ x: 130, y: 306, s: 1.2 }, { top: C.pink, mouth: talking(0, 1) }), rect(-60, 300, 520, 160, C.navy), rect(0, 322, 400, 58, C.yellow), g({ x: t => -t * W }, ...L.filter(l => l.ch !== ' ').map(l => path(l.d, C.navy, { x: l.x + l.w / 2, y: 363 }))), rect(0, 322, 92, 58, C.pink), text('News', 25, C.cream, { x: 46, y: 360 })];
  }),
];
