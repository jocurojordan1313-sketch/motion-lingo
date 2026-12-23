// Pieces shared by the game loops: a fighter, a foe, buttons, health, dust and frame strips.
import type { Kid, Num, Props, Str } from './engine.ts';
import { clamp, k, on, rep, TAU, type Fn } from './motion.ts';
import { C } from './palette.ts';
import { box, buddy, circ, g, line, path, person, rect, text, type Outfit, type Pose } from './parts.ts';

export const full = (c: Str, p: Props = {}) => rect(-60, -60, 520, 520, c, p);
export const wrap = (v: number) => ((v % 1) + 1) % 1;
/** A fighter with a sword. `sw` turns the sword arm: 0 hangs down, -90 points right, -180 straight up. */
export const fighter = (p: Props, sw: Num, pose: Pose = {}, wear: Outfit = {}, steel: Str = C.white) => g(p, person({}, { legL: -16, legR: 18, armL: -30, elbowL: 30, turn: 7, armR: 0, ...pose }, { top: C.pink, ...wear }), g({ x: 16, y: -106, r: sw }, line('M0 0V40', wear.skin ?? C.skin, 12), line('M0 44V118', steel, 10), line('M-13 46H13', C.yellow, 8)));
export const foe = (p: Props, open: Num = 1, c: Str = C.orange, mouth = 'M-9 22Q0 14 9 22') => buddy(c, p, { look: -8, open, mouth });
/** Timeline of single frames under the action, colored by phase. */
export const frames = (cells: string[], head: Fn, y = 360, p: Props = {}) => { const w = 340 / cells.length; return g({ x: 30, y, ...p }, ...cells.map((c, i) => rect(i * w + 1.5, -13, w - 3, 26, t => (head(t) * cells.length >= i ? c : C.navy3), { rx: 4 })), path('M-8 -26H8L0 -15Z', C.white, { x: t => clamp(head(t)) * 340 })); };
export const puff = (x: number, y: number, at: number, dir = 0, c: Str = C.cream, n = 5) => g({ x, y }, ...rep(n, i => { const u = k([at, 0], [at + 0.16, 1, 'out']), q = (i - (n - 1) / 2) / n; return circ(t => (9 + (i % 3) * 4) * (1 - u(t) * 0.75), c, { x: t => (q * 110 + dir * 46) * u(t), y: t => -6 - (14 + (i % 2) * 16) * u(t), o: t => (t >= at && t < at + 0.16 ? 1 : 0) }); }));
export const burst = (x: Num, y: Num, at: number, c: Str, n = 10, far = 90, len = 0.16, p: Props = {}) => g({ x, y, ...p }, ...rep(n, i => { const u = k([at, 0], [at + len, 1, 'out']), a = (i / n) * TAU + 0.2, d = far * (0.7 + (i % 3) * 0.18); return circ(t => 8 * (1 - u(t)) + 0.1, c, { x: t => Math.cos(a) * d * u(t), y: t => Math.sin(a) * d * u(t), o: on(at, at + len) }); }));
export const pad = (press: Num, c: Str = C.pink, label = 'A', p: Props = {}) => g(p, circ(29, C.night), g({ y: t => -7 * (1 - (typeof press === 'function' ? press(t) : press)) }, circ(27, c), text(label, 34, C.white, { y: 12 })));
export const hp = (u: Num, p: Props, c: Str = C.pink, w = 150) => g(p, rect(-w / 2, -12, w, 24, C.night, { rx: 12 }), g({ clip: rect(-w / 2 + 4, -8, w - 8, 16, '#fff', { rx: 8 }) }, rect(-w / 2 + 4, -8, w - 8, 16, c, { x: t => (typeof u === 'function' ? u(t) - 1 : u - 1) * (w - 8) })));
export const coin = (r: number, p: Props = {}) => g(p, circ(r, C.orange), circ(r * 0.78, C.yellow), line(`M0 ${-r * 0.36}V${r * 0.36}`, C.orange, r * 0.26));
export const hop = (a: number, b: number, h: number): Fn => t => { const u = (t - a) / (b - a); return u > 0 && u < 1 ? -4 * h * u * (1 - u) : 0; };
export const label = (s: string, x: Num, y: Num, c: Str = C.cream, size = 30, p: Props = {}) => text(s, size, c, { x, y, ...p });
export const gun = (p: Props = {}, c: Str = C.navy2) => g(p, path('M-60 -22H60V6H8L4 18H-18L-28 60H-62L-50 6H-60Z', c), rect(-52, -16, 104, 7, C.navy3, { rx: 3 }), rect(-6, 6, 5, 16, C.navy3));

