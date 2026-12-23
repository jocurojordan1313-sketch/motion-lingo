import { loop } from '../engine.ts';
import { clamp, k, on, rep, shake } from '../motion.ts';
import { C } from '../palette.ts';
import { block, box, buddy, circ, dashed, g, ground, line, path, person, rect, star, text } from '../parts.ts';

export default [
  loop('hitstop', 2.4, C.sky, 0.36, () => {
    // Contact at 0.28, then nothing moves until 0.44 except the target trembling in place.
    const ax = k([0, 90], [0.14, 66, 'out'], [0.28, 206, 'in'], [0.44, 206], [0.6, 150, 'out'], [0.85, 90]);
    const fist = k([0, 0], [0.14, -26, 'out'], [0.28, 62, 'in'], [0.44, 62], [0.58, 0, 'out']);
    const tremble = (t: number) => (t >= 0.28 && t < 0.44 ? (Math.floor(t * 72) % 2 ? 5 : -5) : 0);
    const tx = k([0.44, 0], [0.62, 260, 'out'], [0.8, 260], [0.8001, 220, 'hold'], [0.94, 0, 'out']);
    const frozen = on(0.28, 0.44);
    return [ground(310, C.navy), rect(0, 0, 400, 400, C.yellow, { o: t => (frozen(t) ? 1 : 0) }), rect(-10, 310, 420, 100, C.navy),
      g({ x: -50, y: -77.5, s: 1.25 },
      g({ x: 276, y: 236, o: frozen }, star(12, 118, 62, C.white, { r: 8 })),
      g({ x: t => 308 + tremble(t) + tx(t), y: k([0.44, 310], [0.52, 262, 'out'], [0.62, 310, 'in'], [1, 310]) }, g({ y: -46, r: k([0.44, 10], [0.62, 150, 'out'], [0.8, 150], [0.8001, 0, 'hold']) }, g({ y: 46, sx: t => (frozen(t) ? 0.82 : 1) }, buddy(C.navy3, {}, { look: -8, ink: C.cream, mouth: 'M-9 22Q0 14 9 22' })))),
      g({ x: ax, y: 310 }, g({ kx: t => -fist(t) * 0.18 }, buddy(C.pink)), g({ x: t => 48 + fist(t) * 0.55, y: -32 }, line('M-20 0H0', C.pink2, 16), circ(22, C.pink2))),
      ...rep(3, i => line(`M${50 + i * 20} ${236 + i * 24}H${130 + i * 10}`, C.white, 8, { o: on(0.22, 0.28) }))),
      // Pause bars: time itself has stopped.
      g({ x: 200, y: 66, o: frozen }, box(14, 46, C.navy, { x: -13, rx: 4 }), box(14, 46, C.navy, { x: 13, rx: 4 }))];
  }),

  loop('coyotetime', 3, C.yellow, 0.4, () => {
    const run = (t: number) => (t < 0.34 || t > 0.74 ? 1 : 0), leg = (ph: number) => (t: number) => (run(t) ? Math.sin((t * 9 + ph) * Math.PI * 2) * 34 : ph ? -34 : 30);
    // Off the ledge at 0.34; the jump is pressed at 0.44, in mid air, and still counts.
    const x = k([0, -40], [0.34, 168, 'lin'], [0.44, 216, 'lin'], [0.74, 312, 'lin'], [1, 470, 'lin']);
    const y = (t: number) => (t < 0.34 ? 262 : t < 0.44 ? 262 + (t - 0.34) * 40 : t < 0.74 ? 266 - 4 * ((t - 0.44) / 0.3) - Math.sin(((t - 0.44) / 0.3) * Math.PI) * 112 : 262);
    const grace = on(0.34, 0.46);
    return [rect(-10, 262, 190, 150, C.navy), rect(-10, 262, 190, 14, C.teal), rect(284, 262, 130, 150, C.navy), rect(284, 262, 130, 14, C.teal),
      g({ o: grace }, dashed('M186 268H246', C.pink, 9, '1 15'), circ(24, C.cream, { x: 216, y: 84 }),
        line(t => { const a = clamp((t - 0.34) / 0.1, 0.02, 0.98) * Math.PI * 2; return `M216 84L216 68A16 16 0 ${a > Math.PI ? 1 : 0} 1 ${(216 + Math.sin(a) * 16).toFixed(1)} ${(84 - Math.cos(a) * 16).toFixed(1)}Z`; }, C.pink, 3, { fill: C.pink })),
      ...rep(6, i => { const u = (i + 1) / 7, tt = 0.44 + u * 0.3; return circ(5, C.cream, { x: x(tt), y: y(tt) - 60, o: k([tt - 0.01, 0], [tt, 1], [0.8, 1], [0.88, 0]) }); }),
      g({ x, y }, person({ s: 0.86 }, { legL: leg(0), legR: leg(0.5), kneeL: -18, kneeR: -26, armL: t => (run(t) ? -leg(0)(t) : -120), armR: t => (run(t) ? -leg(0.5)(t) : 120), lean: 8, turn: 6 }, { top: C.pink }))];
  }),

  loop('telegraph', 3.2, C.navy, 0.38, () => {
    const club = k([0.08, 30], [0.26, -34, 'out'], [0.52, -46, 'lin'], [0.59, 124, 'in'], [0.76, 124], [0.94, 30]);
    const warn = (t: number) => (t > 0.14 && t < 0.56 ? 0.35 + 0.65 * (Math.floor((t - 0.14) * (t > 0.38 ? 40 : 19)) % 2) : 0);
    const hero = k([0, 268], [0.42, 268], [0.54, 352, 'out'], [0.8, 352], [0.96, 268]);
    const q = shake(0.59, 0.16, 14, 4);
    return [g({ y: q }, ground(318, C.navy2),
      g({ x: 262, y: 330, o: warn }, path('M-74 0A74 17 0 1 0 74 0A74 17 0 1 0 -74 0Z', C.pink)),
      g({ x: 118, y: 318 }, g({ kx: k([0.08, 0], [0.26, 12, 'out'], [0.52, 14], [0.59, -14, 'in'], [0.76, -14], [0.94, 0]) },
        buddy(t => (warn(t) > 0.5 ? C.pink : C.pink2), { s: 1.75 }, { ink: C.cream, mouth: 'M-10 22Q0 12 10 22' }),
        line('M20 -120L44 -112M72 -120L50 -112', C.cream, 7, { x: -34, y: 0 }),
        g({ x: 44, y: -84, r: club }, line('M0 0V-46', C.orange, 15), path('M-17 -44L-27 -118Q0 -140 27 -118L17 -44Z', C.yellow), circ(19, C.pink2)))),
      g({ x: 262, y: 322, o: on(0.59, 0.72) }, ...rep(7, i => g({ r: -90 + i * 30 }, g({ y: k([0.59, -24], [0.72, -92, 'out']) }, circ(9, C.cream, { s: k([0.59, 1.2], [0.72, 0.1]) }))))),
      g({ x: hero, y: t => 324 - Math.sin(clamp((t - 0.42) / 0.12) * Math.PI) * 52 }, person({ s: 0.8 }, { armL: t => (t > 0.42 && t < 0.56 ? -110 : -10), armR: t => (t > 0.42 && t < 0.56 ? 110 : 10), turn: -6 }, { top: C.sky, legs: C.cream, hair: C.orange })),
      g({ x: 118, y: 108, s: k([0.14, 0], [0.2, 1, 'back'], [0.54, 1], [0.58, 0]) }, text('!', 92, C.yellow, { y: 0 })))];
  }),

  loop('hitflash', 2, C.navy, 0.255, () => {
    // Pure white for two frames at each hit, then straight back to normal.
    const hits = [0.24, 0.62], flash = (t: number) => hits.some(a => t >= a && t < a + 0.05);
    const skin = (c: string) => (t: number) => (flash(t) ? C.white : c);
    const push = (t: number) => hits.reduce((s, a) => s + (t >= a ? 16 * Math.max(0, 1 - (t - a) / 0.16) : 0), 0);
    return [ground(320, C.navy2),
      ...hits.map(a => g({ x: k([a - 0.16, -30], [a, 190, 'lin']), y: 226, o: on(a - 0.16, a) }, box(74, 12, C.yellow, { x: -40, rx: 6, o: 0.5 }), circ(16, C.yellow))),
      g({ x: t => 262 + push(t), y: 320 }, g({ s: 2 },
        path('M-34 -84L-46 -112L-16 -92ZM34 -84L46 -112L16 -92Z', skin(C.pink2)), block(84, 92, skin(C.pink), { rx: 30 }),
        g({ y: -56, x: -8 }, circ(11, skin(C.cream), { x: -16 }), circ(11, skin(C.cream), { x: 16 }), circ(5, skin(C.navy), { x: -19 }), circ(5, skin(C.navy), { x: 13 }), line('M-9 22Q0 14 9 22', skin(C.navy), 4)))),
      ...hits.map(a => g({ x: 176, y: 226, o: on(a, a + 0.1) }, ...rep(6, i => g({ r: 90 + i * 36 }, line('M0 0H22', C.white, 7, { x: k([a, 14], [a + 0.1, 46, 'out']) })))))];
  }),

  loop('lootdrop', 3, C.navy2, 0.5, () => {
    const lid = k([0.12, 1], [0.18, 0.86], [0.26, -0.75, 'back'], [0.88, -0.75], [0.95, 1]);
    const item = (i: number, x: number, draw: ReturnType<typeof g>) => { const a = 0.24 + i * 0.05; const u = (t: number) => clamp((t - a) / 0.2), b = (t: number) => clamp((t - a - 0.2) / 0.1);
      return g({ x: t => 200 + x * (u(t) * 0.86 + b(t) * 0.14), y: t => 270 - Math.sin(u(t) * Math.PI) * 170 + u(t) * 62 - Math.sin(b(t) * Math.PI) * 26, s: k([a, 0], [a + 0.08, 1], [0.84, 1], [0.92, 0]), r: t => (1 - u(t)) * 200 }, draw); };
    const beam = (x: number, c: string, a: number) => rect(x - 13, 70, 26, 262, c, { o: k([a, 0], [a + 0.08, 0.55], [0.84, 0.4], [0.9, 0]) });
    return [ground(320, C.navy), beam(68, C.sky, 0.5), beam(332, C.yellow, 0.6),
      g({ x: 200, y: t => 322 + (t > 0.08 && t < 0.2 ? Math.sin(t * 260) * 2.5 : 0) },
        block(116, 58, C.orange, { rx: 6 }), path('M-46 -54H46V-62H-46Z', C.cream, { o: on(0.2, 0.92) }), rect(-58, -36, 116, 9, C.navy2), box(24, 28, C.cream, { y: -32, rx: 5 }),
        g({ x: -58, y: t => (lid(t) < 0 ? -58 + lid(t) * 46 : -58), sy: t => Math.max(0.3, Math.abs(lid(t))) }, path('M0 0V-14Q0 -44 30 -44H86Q116 -44 116 -14V0Z', C.yellow), rect(48, -44, 20, 44, C.orange))),
      item(0, -132, path('M0 -26L22 -6L0 28L-22 -6Z', C.sky, { stroke: C.white, 'stroke-width': 4 })),
      item(1, 72, circ(18, C.yellow, { stroke: C.orange, 'stroke-width': 6 })), item(2, -66, circ(18, C.yellow, { stroke: C.orange, 'stroke-width': 6 })),
      item(3, 132, star(5, 32, 14, C.pink, { stroke: C.cream, 'stroke-width': 4 }))];
  }),
];
