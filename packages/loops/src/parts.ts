// Shapes, lettering, characters and props shared by every loop.
import { h, type Kid, type Node, type Num, type Props, type Str } from './engine.ts';
import { clamp, lerp, rad, rep, TAU, type Fn } from './motion.ts';
import { C, mix } from './palette.ts';
import { letters, type FaceName } from './type.ts';

export const n1 = (v: number) => Math.round(v * 10) / 10;
const val = (v: Num, t: number) => (typeof v === 'function' ? v(t) : v);

// ---------- shapes ----------
export const g = (p: Props, ...kids: Kid[]): Node => h('g', p, ...kids);
/** Rectangle from its top left corner. */
export const rect = (x: Num, y: Num, width: Num, height: Num, fill: Str, p: Props = {}): Node =>
  g(pick(p), h('rect', { x: undefined, ...geo({ x, y }), width, height, fill, ...rest(p) }));
/** Rectangle centered on its own 0,0, so it scales and turns around its middle. */
export const box = (w: number, ht: number, fill: Str, p: Props = {}): Node =>
  h('path', { d: roundRect(-w / 2, -ht / 2, w, ht, Number(p.rx ?? 0)), fill, ...p, rx: undefined });
/** Rectangle standing on its own 0,0. */
export const block = (w: number, ht: number, fill: Str, p: Props = {}): Node =>
  h('path', { d: roundRect(-w / 2, -ht, w, ht, Number(p.rx ?? 0)), fill, ...p, rx: undefined });
export const circ = (r: Num, fill: Str, p: Props = {}): Node => h('circle', { radius: r, fill, ...p });
export const oval = (rx: Num, ry: Num, fill: Str, p: Props = {}): Node => h('ellipse', { rx, ry, fill, ...p });
export const path = (d: Str, fill: Str, p: Props = {}): Node => h('path', { d, fill, ...p });
/** An open stroke. */
export const line = (d: Str, stroke: Str, width: Num, p: Props = {}): Node =>
  h('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...p });
export const poly = (pts: [number, number][], fill: Str, p: Props = {}): Node => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('') + 'Z', fill, p);

const MOVES = ['x', 'y', 'r', 'kx', 's', 'sx', 'sy', 'o', 'blur', 'clip'];
const pick = (p: Props) => Object.fromEntries(Object.entries(p).filter(([key]) => MOVES.includes(key)));
const rest = (p: Props) => Object.fromEntries(Object.entries(p).filter(([key]) => !MOVES.includes(key)));
// SVG's own x and y share names with the transform props, so position rects with a transform instead.
const geo = ({ x, y }: { x: Num; y: Num }): Props => ({ x, y });
function roundRect(x: number, y: number, w: number, ht: number, r: number): string {
  r = Math.min(r, w / 2, ht / 2);
  if (!r) return `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(ht)}h${n1(-w)}z`;
  const a = (dx: number, dy: number) => `a${n1(r)} ${n1(r)} 0 0 1 ${n1(dx)} ${n1(dy)}`;
  return `M${n1(x + r)} ${n1(y)}h${n1(w - 2 * r)}${a(r, r)}v${n1(ht - 2 * r)}${a(-r, r)}h${n1(2 * r - w)}${a(-r, -r)}v${n1(2 * r - ht)}${a(r, -r)}z`;
}
/** A star with `points` points. */
export const star = (points: number, outer: number, inner: number, fill: Str, p: Props = {}): Node =>
  poly(rep(points * 2, i => { const a = (Math.PI * i) / points - Math.PI / 2, R = i % 2 ? inner : outer; return [Math.cos(a) * R, Math.sin(a) * R] as [number, number]; }), fill, p);
/** Dashed or dotted guide. */
export const dashed = (d: Str, stroke: Str, width = 3, dash = '1 9', p: Props = {}): Node => line(d, stroke, width, { 'stroke-dasharray': dash, ...p });
/** A shape for `clip`. */
export const window_ = (x: number, y: number, w: number, ht: number, rx = 0): Node => h('path', { d: roundRect(x, y, w, ht, rx) });

// ---------- lettering ----------
/** Centered text, 0,0 at the middle of the baseline. */
export function text(str: string, size: number, fill: Str, p: Props = {}, tracking = 0, font: FaceName = 'brand'): Node {
  const { list, width } = letters(str, size, tracking, font);
  return g(p, ...list.map(l => l.ch === ' ' ? null : path(l.d, fill, { x: n1(l.x + l.w / 2 - width / 2) })));
}
/** Centered text with each letter moved on its own by `each`. */
export function spell(str: string, size: number, fill: Str, each: (i: number, ch: string) => Props, tracking = 0, font: FaceName = 'brand'): Node {
  const { list, width } = letters(str, size, tracking, font);
  return g({}, ...list.map((l, i) => l.ch === ' ' ? null : g({ x: n1(l.x + l.w / 2 - width / 2) }, g(each(i, l.ch), path(l.d, fill)))));
}

// ---------- characters ----------
/** Two eyes. `look` shifts them sideways; `open` 0 to 1 closes them. */
export const eyes = (gap: number, size: number, fill: Str = C.navy, p: Props = {}, open: Num = 1): Node =>
  g(p, oval(size, size * 1.25, fill, { x: -gap / 2, sy: open }), oval(size, size * 1.25, fill, { x: gap / 2, sy: open }));

/** The stand-in actor: a rounded block with a face. Stands on its own 0,0, about 90 tall. */
export const buddy = (fill: Str, p: Props = {}, face: { look?: Num; ink?: Str; mouth?: string; open?: Num } = {}): Node =>
  g(p, block(84, 92, fill, { rx: 30 }),
    g({ x: face.look ?? 8, y: -56 }, eyes(30, 5.5, face.ink ?? C.navy, {}, face.open ?? 1),
      line(face.mouth ?? 'M-9 17Q0 25 9 17', face.ink ?? C.navy, 4)));

export interface Pose { legL?: Num; legR?: Num; kneeL?: Num; kneeR?: Num; armL?: Num; armR?: Num; elbowL?: Num; elbowR?: Num; lean?: Num; turn?: Num }
export interface Outfit { top?: Str; legs?: Str; skin?: Str; hair?: Str; ink?: Str; face?: boolean }
/** A person, side-on or facing us. Feet at 0,0, about 150 tall. Angles in degrees, 0 hangs straight down, positive swings right. */
export function person(p: Props = {}, pose: Pose = {}, wear: Outfit = {}): Node {
  const top = wear.top ?? C.yellow, legs = wear.legs ?? C.navy2, skin = wear.skin ?? C.skin, hair = wear.hair ?? C.navy;
  const limb = (x: number, y: number, a: Num = 0, b: Num = 0, len: number, color: Str, width: number) => {
    const d = (t: number) => {
      const A = rad(val(a, t)), B = A + rad(val(b, t));
      const kx = x + Math.sin(A) * len, ky = y + Math.cos(A) * len;
      return `M${n1(x)} ${n1(y)}L${n1(kx)} ${n1(ky)}L${n1(kx + Math.sin(B) * len)} ${n1(ky + Math.cos(B) * len)}`;
    };
    return line(typeof a === 'function' || typeof b === 'function' ? d : d(0), color, width);
  };
  return g(p,
    limb(-7, -62, pose.legL, pose.kneeL, 28, legs, 15), limb(7, -62, pose.legR, pose.kneeR, 28, legs, 15),
    g({ y: -62, r: pose.lean ?? 0 },
      limb(-16, -46, pose.armL ?? -8, pose.elbowL, 21, skin, 11),
      block(42, 58, top, { rx: 16, y: 6 }),
      limb(16, -46, pose.armR ?? 8, pose.elbowR, 21, skin, 11),
      circ(21, skin, { y: -74 }),
      path('M-23 -74a23 23 0 0 1 46 0q-10 -9 -23 -9t-23 9z', hair),
      wear.face === false ? null : g({ x: pose.turn ?? 0, y: -71 }, eyes(15, 2.8, wear.ink ?? C.navy))));
}
/** Walking or running legs and arms: `steps` whole strides per loop. */
export const stride = (steps: number, reach = 28, bend = 34): Pose => {
  const s = (ph: number): Fn => t => Math.sin(2 * Math.PI * (t * steps + ph));
  return {
    legL: t => s(0)(t) * reach, legR: t => s(0.5)(t) * reach,
    kneeL: t => -bend * Math.max(0, s(0.25)(t)) - 4, kneeR: t => -bend * Math.max(0, s(0.75)(t)) - 4,
    armL: t => s(0.5)(t) * reach, armR: t => s(0)(t) * reach, elbowL: bend * 0.8, elbowR: bend * 0.8,
  };
};
/** Head and shoulders, facing us. Chin at 0,0; the head is 120 wide and reaches up to -150. */
export function bust(p: Props = {}, o: { skin?: Str; hair?: Str; top?: Str; ink?: Str; over?: Kid; eyes?: Num } = {}): Node {
  const skin = o.skin ?? C.skin;
  return g(p,
    path('M-118 190V96Q-118 42 -62 34H62Q118 42 118 96V190Z', o.top ?? C.yellow),
    path('M-24 -20H24V40Q0 66 -24 40Z', skin),
    path(HEAD, skin),
    path(HAIR, o.hair ?? C.navy),
    g({ y: -66 }, eyes(48, 6.5, o.ink ?? C.navy, {}, o.eyes ?? 1), line('M-15 36Q0 48 15 36', o.ink ?? C.navy, 5), line('M0 6Q7 20 -3 21', o.ink ?? C.navy, 4)),
    o.over);
}
export const HEAD = 'M-60 -84Q-60 -146 0 -146T60 -84V-58Q60 0 0 0T-60 -58Z';
export const HAIR = 'M-66 -72Q-74 -160 0 -160T66 -72Q58 -112 22 -112Q-40 -112 -66 -72Z';

// ---------- props ----------
/** Movie camera seen from the side, lens at 0,0 pointing right. */
export const camera = (fill: Str = C.navy, p: Props = {}, lens: Str = C.yellow): Node =>
  g(p, path('M-18 -11L4 -17V17L-18 11Z', lens), box(56, 40, fill, { x: -44, rx: 9 }), circ(14, fill, { x: -58, y: -31 }), circ(12, fill, { x: -31, y: -30 }));
export const tree = (p: Props = {}, leaf: Str = C.teal, trunk: Str = C.navy2): Node =>
  g(p, block(10, 40, trunk, { rx: 3 }), circ(32, leaf, { y: -62 }), circ(22, leaf, { x: -20, y: -44 }), circ(22, leaf, { x: 20, y: -44 }));
export const house = (p: Props = {}, wall: Str = C.cream, roof: Str = C.pink, glass: Str = C.sky): Node =>
  g(p, block(92, 66, wall), path('M-58 -62L0 -112L58 -62Z', roof), block(24, 38, C.navy, { x: 20, rx: 3 }), box(24, 24, glass, { x: -20, y: -36, rx: 3 }));
/** Tower block with lit windows. */
export const tower = (w: number, ht: number, fill: Str, win: Str, p: Props = {}): Node =>
  g(p, block(w, ht, fill), ...[1, 0].map(lit => path(rep(Math.floor((ht - 14) / 22), r => rep(Math.floor((w - 8) / 16), c => ((r * 7 + c * 5) % 4 ? 1 : 0) === lit ? `M${n1(-w / 2 + 8 + c * 16)} ${n1(-ht + 12 + r * 22)}h8v11h-8z` : '').join('')).join(''), win, { o: lit ? 1 : 0.25 })));
export const ground = (y: number, fill: Str): Node => rect(-60, y, 520, 460 - y, fill);
/** Little lamp seen from above, for lighting diagrams. Points right. */
export const lamp = (fill: Str, p: Props = {}, beam: Num = 0): Node =>
  g(p, path('M10 -9L62 -30V30L10 9Z', C.yellow, { o: beam }), path('M-14 -10H4L12 -17V17L4 10H-14Z', fill));
export const arrow = (len: number, color: Str, width = 7, p: Props = {}): Node =>
  g(p, line(`M0 0H${len}M${len - 13} -13L${len} 0L${len - 13} 13`, color, width));

// ---------- drawing over time ----------
export interface Trace { d: string; len: number; /** The point a fraction of the way along. */ at: (u: number) => [number, number] }
/** A path through points that knows its own length, for lines that draw themselves. */
export function trace(pts: [number, number][]): Trace {
  const run = [0];
  pts.forEach(([x, y], i) => { if (i) run.push(run[i - 1] + Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1])); });
  const len = run[run.length - 1];
  return {
    d: 'M' + pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L'), len,
    at: u => { const s = clamp(u) * len, i = Math.max(1, run.findIndex(r => r >= s)), f = (s - run[i - 1]) / (run[i] - run[i - 1] || 1); return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; },
  };
}
/** The traced line, drawn up to `u`. */
export const drawn = (t: Trace, u: Fn, stroke: Str, width: number, p: Props = {}): Node =>
  line(t.d, stroke, width, { 'stroke-dasharray': `${n1(t.len)} ${n1(t.len + 20)}`, 'stroke-dashoffset': time => t.len * (1 - clamp(u(time))) + (u(time) <= 0 ? 10 : 0), ...p });
/** Points of a curve given as a function of 0 to 1. */
export const curve = (n: number, f: (u: number) => [number, number]): [number, number][] => rep(n + 1, i => f(i / n));

// ---------- screens ----------
/** A phone with its screen at 0,0 to 200,340. Kids are cut to the screen. */
export const phone = (p: Props, screen: Str, ...kids: Kid[]): Node =>
  g(p, box(224, 364, C.navy, { x: 100, y: 170, rx: 34 }), g({ clip: window_(0, 0, 200, 340, 22) }, rect(0, 0, 200, 340, screen), ...kids));
/** A browser window with its page at 0,0 to w,ht. */
export const browser = (w: number, ht: number, p: Props, page: Str, ...kids: Kid[]): Node =>
  g(p, h('path', { d: roundRect(-8, -36, w + 16, ht + 44, 18), fill: C.navy }), ...[C.pink, C.yellow, C.teal].map((c, i) => circ(5.5, c, { x: 12 + i * 18, y: -17 })), g({ clip: window_(0, 0, w, ht, 10) }, rect(0, 0, w, ht, page), ...kids));
/** Mouse pointer, tip at 0,0. */
export const pointer = (p: Props = {}): Node => path('M0 0L0 44L11 34L19 53L29 49L21 30L36 29Z', C.white, { stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round', ...p });
/** A fingertip. `down` 0 to 1 presses it. */
export const finger = (x: Num, y: Num, down: Fn, p: Props = {}): Node =>
  g({ x, y, s: t => 1.25 - down(t) * 0.25, ...p }, circ(22, C.pink, { o: 0.9, stroke: C.white, 'stroke-width': 4 }));
/** Lines of pretend text. */
export const words = (x: number, y: number, widths: number[], fill: Str = C.navy, gap = 20, ht = 9): Node =>
  g({ x, y }, ...widths.map((w, i) => rect(0, i * gap, w, ht, fill, { rx: ht / 2 })));
/** Pretend photo: sun and hills, filling w by ht from 0,0. */
export const photo = (w: number, ht: number, sky: Str = C.sky, hill: Str = C.teal, sun: Str = C.yellow, p: Props = {}): Node =>
  g(p, g({ clip: window_(0, 0, w, ht, 12) }, rect(0, 0, w, ht, sky), circ(Math.min(w, ht) * 0.15, sun, { x: w * 0.72, y: ht * 0.3 }),
    path(`M0 ${n1(ht)}V${n1(ht * 0.72)}Q${n1(w * 0.28)} ${n1(ht * 0.4)} ${n1(w * 0.55)} ${n1(ht * 0.7)}T${n1(w)} ${n1(ht * 0.62)}V${n1(ht)}Z`, hill)));
export const HEART = 'M0 34C-60 -4 -34 -46 0 -20C34 -46 60 -4 0 34Z';
export const tick = (color: Str, width = 10, p: Props = {}): Node => line('M-18 2L-5 15L20 -14', color, width, p);
/** A number that travels from a to b as u goes from 0 to 1. */
export const blend = (u: Fn) => (a: number, b: number): Fn => t => a + (b - a) * u(t);
/** A rounded panel centered on its own spot, with things on it. */
export const card = (w: number, ht: number, fill: Str, p: Props = {}, ...kids: Kid[]): Node => g(p, box(w, ht, fill, { rx: 18 }), ...kids);
/** The phone almost every interface loop happens on. */
export const handset = (screen: Str, ...kids: Kid[]): Node => phone({ x: 100, y: 30 }, screen, ...kids);
/** Something on screen between two moments, with short fades. */
export const during = (a: number, b: number, fade = 0.05): Fn => t => Math.max(0, Math.min(1, (t - a) / fade, (b - t) / fade));

export interface Gait { stride?: number; lift?: number; hip?: number; bob?: number; bounces?: number; lean?: number; arm?: number; elbow?: number; stance?: number; hunch?: number; head?: Num; toe?: number }
/** Elbow or knee between two points, for two bones of the same length. `side` picks which way it bends. */
export const joint = (ax: number, ay: number, bx: number, by: number, len: number, side = 1): [number, number, number, number] => {
  const dx = bx - ax, dy = by - ay, d = Math.min(len * 2 - 0.01, Math.max(1, Math.hypot(dx, dy))), k = d / Math.max(1, Math.hypot(dx, dy)), out = Math.sqrt(len * len - (d / 2) ** 2) * side;
  return [ax + (dx * k) / 2 + (dy * k / d) * out, ay + (dy * k) / 2 - (dx * k / d) * out, ax + dx * k, ay + dy * k];
};
/** Someone walking to the right, seen from the side, about 190 tall with feet at 0,0. `ph` is where in the step cycle they are: 0 is contact, .08 down, .25 passing, .38 up. */
export function walker(p: Props, ph: Fn, gait: Gait = {}, wear: Outfit = {}): Node {
  const q = { stride: 38, lift: 22, hip: 84, bob: 5, bounces: 2, lean: 4, arm: 32, elbow: 24, stance: 0.5, hunch: 0, head: 0, toe: 22, ...gait };
  const skin = wear.skin ?? C.skin, top = wear.top ?? C.pink, legs = wear.legs ?? C.navy2, hair = wear.hair ?? C.navy, shoe = C.navy, far = (c: Str) => (typeof c === 'string' ? mix(c, C.navy, 0.3) : c);
  const w = (v: number) => ((v % 1) + 1) % 1, hipY = (t: number) => -q.hip + q.bob * Math.cos(TAU * q.bounces * (ph(t) - 0.08));
  const foot = (u: number): [number, number, number] => {
    if (u < q.stance) { const v = u / q.stance; return [q.stride * (1 - 2 * v), 0, v < 0.12 ? -q.toe * (1 - v / 0.12) : v > 0.72 ? ((v - 0.72) / 0.28) * q.toe * 1.4 : 0]; }
    const v = (u - q.stance) / (1 - q.stance), e = v * v * (3 - 2 * v); return [q.stride * (2 * e - 1), -q.lift * Math.sin(Math.PI * v), q.toe * 1.4 * (1 - v) - q.toe * v];
  };
  const leg = (off: number, color: Str): Kid[] => {
    const f = (t: number) => foot(w(ph(t) + off)), heel = (t: number) => { const [x, y, a] = f(t); return [x - 8, y - 9 - Math.max(0, a) * 0.42] as const; };
    return [line(t => { const h = hipY(t), [ax, ay] = heel(t), [kx, ky, ex, ey] = joint(0, h, ax, ay, 40, 1); return `M0 ${n1(h)}L${n1(kx)} ${n1(ky)}L${n1(ex)} ${n1(ey)}`; }, color, 17),
      g({ x: t => heel(t)[0], y: t => heel(t)[1], r: t => f(t)[2] }, path('M-11 9V-2Q-11 -10 0 -9Q12 -4 24 2Q28 9 20 9Z', shoe))];
  };
  const arm = (off: number, color: Str): Kid => line(t => { const a = rad(-Math.cos(TAU * (ph(t) + off)) * q.arm - q.hunch * 0.6), b = a + rad(q.elbow + Math.max(0, -Math.cos(TAU * (ph(t) + off))) * q.elbow * 0.6), x = Math.sin(a) * 27, y = -46 + Math.cos(a) * 27; return `M0 -46L${n1(x)} ${n1(y)}L${n1(x + Math.sin(b) * 26)} ${n1(y + Math.cos(b) * 26)}`; }, color, 12);
  const upper = (...kids: Kid[]) => g({ y: hipY, r: q.lean + q.hunch * 0.5 }, ...kids);
  return g(p, upper(arm(0.5, far(skin))), ...leg(0.5, far(legs)), ...leg(0, legs),
    upper(block(40, 62, top, { rx: 18, y: 8 }), g({ y: -62, r: t => q.hunch * 0.4 + val(q.head, t) }, circ(23, skin, { x: 5, y: -16 }), circ(3.4, C.navy, { x: 18, y: -17 }), path('M-20 -8Q-26 -42 8 -41Q27 -40 27 -26Q14 -32 2 -26Q-2 -12 -14 -4Z', hair)), arm(0, skin)));
}
