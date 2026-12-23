import { loop, type Str } from '../engine.ts';
import { clamp, k, lerp, rep } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { block, bust, circ, g, line, path, person, rect, tower } from '../parts.ts';

/** A wipe that shows the same picture before and after. */
const wipe = k([0.04, 372], [0.4, 70, 'io'], [0.62, 70], [0.96, 372, 'io']);
const handle = g({ x: wipe }, rect(-3, 0, 6, 400, C.white), circ(22, C.white, { y: 340 }), line('M-7 -7L-13 0L-7 7M7 -7L13 0L7 7', C.navy, 4, { y: 340 }));
const revealed = (...kids: Parameters<typeof g>[1][]) => g({ clip: g({}, rect(wipe, 0, 420, 400, '#fff')) }, ...kids);

export default [
  loop('tealorange', 5, C.cream, 0.5, () => {
    const pic = (sky: string, far: string, near: string, skin: string, top: string, hair: string, glow: string) => g({}, rect(0, 0, 400, 400, sky), circ(46, glow, { x: 318, y: 96 }),
      ...rep(6, i => tower(66, 130 + ((i * 71) % 110), i % 2 ? far : near, glow, { x: 26 + i * 72, y: 330 })), rect(0, 316, 400, 90, near), bust({ x: 200, y: 262, s: 1.12 }, { skin, top, hair, ink: hair }));
    return [pic('#C9CDD2', '#A3A6AC', '#8B8E95', '#D9AD94', '#B79C8A', '#4A4648', '#E6E1D6'), revealed(pic('#1E8C93', '#12666F', '#0B434D', '#FF9F5A', '#F0702B', '#08262E', '#FFC27A')), handle];
  }),

  loop('crushedblacks', 5, '#3A3F66', 0.5, () => {
    // Pull the shadows down and everything hiding in them is gone.
    const pic = (wall: string, a: string, b: string, c: string) => g({}, rect(0, 0, 400, 400, wall), rect(0, 318, 400, 90, a), rect(26, 96, 116, 226, a),
      ...rep(3, i => g({ y: 118 + i * 68 }, rect(36, 0, 96, 56, b), ...rep(5, j => rect(42 + j * 17, 12 + ((i + j) % 3) * 6, 12, 44 - ((i + j) % 3) * 6, (i + j) % 2 ? c : a)))),
      g({ x: 326, y: 322 }, block(104, 58, b, { rx: 14 }), block(104, 108, a, { rx: 16, y: -6 }), block(92, 28, c, { rx: 10, y: -30 })));
    const light = g({}, rect(176, 52, 96, 118, C.yellow, { rx: 4 }), line('M224 52V170M176 111H272', '#0A0A12', 6), g({ x: 224, y: 330 }, person({ s: 1.22 }, {}, { top: C.pink, legs: '#0A0A12', hair: '#0A0A12', skin: C.skin })));
    const drop = (t: number) => 1 - clamp((wipe(t) - 70) / 302);
    return [pic('#3A3F66', '#262A4C', '#4A5080', '#6A70A6'), revealed(pic('#050509', '#000000', '#000000', '#000000')), light, handle,
      // The tone curve: the foot of the line is squashed to the floor.
      g({ x: 306, y: 22 }, rect(0, 0, 76, 76, C.cream, { rx: 10 }), line(t => { const x = lerp(8, 32, drop(t)); return `M8 68H${x.toFixed(1)}L68 8`; }, C.pink, 6), circ(6, C.navy, { x: t => lerp(8, 32, drop(t)), y: 68 }))];
  }),

  loop('splitcomplementary', 6, C.cream, 0.1, () => {
    const hues = ['#FFD21F', '#FFA51F', '#FF7A2B', '#F5473B', '#D63384', '#8B45C9', '#5548D9', '#2B6CE0', '#1F9ED1', '#17A89A', '#38B35A', '#A3CB38'];
    const wedge = (r0: number, r1: number, a: number) => { const p = (r: number, d: number) => `${(Math.sin((d * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((d * Math.PI) / 180) * r).toFixed(1)}`; return `M${p(r0, a - 14)}L${p(r1, a - 14)}A${r1} ${r1} 0 0 1 ${p(r1, a + 14)}L${p(r0, a + 14)}A${r0} ${r0} 0 0 0 ${p(r0, a - 14)}Z`; };
    const at = [0, 4, 8], start = (t: number) => k([0.27, 0], [0.33, 120], [0.6, 120], [0.66, 240], [0.93, 240], [0.99, 360])(t);
    const pickc = (o: number) => (t: number) => hues[(at[Math.min(2, Math.floor(((t + 0.04) % 1) * 3))] + o) % 12];
    const active = (i: number) => (t: number) => { const s = at[Math.min(2, Math.floor(((t + 0.04) % 1) * 3))]; return [s, s + 5, s + 7].some(q => q % 12 === i) ? 1 : 0; };
    return [g({ x: 200, y: 166 }, ...hues.map((c, i) => g({ s: t => 1 + active(i)(t) * 0.11 }, path(wedge(74, 128, i * 30), c, { o: t => 0.3 + active(i)(t) * 0.7 }))),
      g({ r: start }, line('M0 0V-62M0 0L31 54M0 0L-31 54', C.navy, 7), circ(10, C.navy), circ(12, C.navy, { y: -62 }), circ(8, C.navy, { x: 31, y: 54 }), circ(8, C.navy, { x: -31, y: 54 }), g({ y: 64 }, line('M-8 -8L8 8M8 -8L-8 8', C.navy, 5, { o: 0.35 })))),
      rect(60, 326, 156, 48, pickc(0), { rx: 12 }), rect(224, 326, 54, 48, pickc(5), { rx: 12 }), rect(286, 326, 54, 48, pickc(7), { rx: 12 })];
  }),

  loop('selectivecolor', 4.4, C.sky, 0.6, () => {
    const u = k([0.14, 0], [0.36, 1], [0.84, 1], [0.98, 0]);
    const grey = (c: string): Str => { const [r, gg, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), v = Math.round(r * 0.3 + gg * 0.59 + b * 0.11).toString(16).padStart(2, '0'); return t => mix(c, `#${v}${v}${v}`, u(t)); };
    const skin = grey(C.skin), walk = (d: number) => (t: number) => Math.sin((t * 4 + d) * Math.PI * 2) * 20;
    const man = (x: number, s: number, top: string, d: number) => person({ x, y: 340, s }, { legL: walk(d), legR: walk(d + 0.5), armL: walk(d + 0.5), armR: walk(d) }, { top: grey(top), legs: grey(C.navy2), hair: grey(C.navy), skin, ink: grey(C.navy) });
    const win = (x: number, ht: number, c: string) => g({ x, y: 300 }, block(84, ht, grey(c)), ...rep(6, i => rect(-28 + (i % 2) * 34, -ht + 20 + Math.floor(i / 2) * 40, 22, 24, grey(C.yellow))));
    return [rect(0, 0, 400, 300, grey(C.sky)), win(50, 210, C.pink), win(150, 160, C.navy3), win(252, 230, C.orange), win(350, 180, C.teal), rect(0, 296, 400, 110, grey(C.cream2)),
      man(70, 1.05, C.teal, 0), man(338, 1.12, C.sky, 0.3), man(142, 0.95, C.yellow, 0.6),
      // The one thing that keeps its color.
      g({ x: 238, y: 362 }, person({ s: 1.35 }, { legL: walk(0.2), legR: walk(0.7), armL: walk(0.7), armR: walk(0.2) }, { top: C.pink, legs: grey(C.navy2), hair: grey(C.navy), skin, ink: grey(C.navy) }), path('M-28 -96H28L38 -52H-38Z', C.pink))];
  }),
];
