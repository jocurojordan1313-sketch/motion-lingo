import { readFileSync } from 'node:fs';

type Entry = [token: string, fallback: string] | { mix: [string, string, number] };
const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const tokens = read('../../brand/src/tokens.json');
const raw: Record<string, Entry> = read('../palette.json');
/** The brand tokens this palette points at arrive together, so use all of them or none. */
const ready = Boolean(tokens.color.navy && tokens.color.yellow);

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
/** Blend two hex colors, 0 = a, 1 = b. */
export const mix = (a: string, b: string, u: number): string => {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.min(1, Math.max(0, u))).toString(16).padStart(2, '0')).join('');
};
function get(name: string): string {
  if (name.startsWith('#')) return name;
  const e = raw[name];
  if (!e) throw new Error(`palette.json has no "${name}"`);
  if (!Array.isArray(e)) return mix(get(e.mix[0]), get(e.mix[1]), e.mix[2]);
  const found = ready && e[0] ? e[0].split('.').reduce<any>((o, key) => o?.[key], tokens) : undefined;
  return (Array.isArray(found) ? found[0] : found) ?? e[1];
}
const names = ['cream', 'cream2', 'navy', 'navy2', 'navy3', 'night', 'yellow', 'orange', 'pink', 'pink2', 'sky', 'teal', 'white', 'skin', 'skin2'] as const;
/** The brand colors loops are drawn with. Edit packages/loops/palette.json to change them. */
export const C = Object.fromEntries(names.map(n => [n, get(n)])) as Record<(typeof names)[number], string>;
/** First family in the brand's display font, for lettering. */
export const displayFont: string = /^'?([^',]+)/.exec(get('lettering'))![1];
