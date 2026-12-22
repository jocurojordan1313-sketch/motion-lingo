// Lettering as outlines, so a loop looks the same everywhere without loading a font.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import opentype from 'opentype.js';
import { displayFont } from './palette.ts';

interface Glyph { advanceWidth: number; getPath(x: number, y: number, size: number): { toPathData(dp: number): string } }
interface Face { unitsPerEm: number; charToGlyph(c: string): Glyph; getKerningValue(a: Glyph, b: Glyph): number }

/** Typefaces for demos that are about a kind of letter. Everything else uses the brand's display font. */
const FACES = {
  brand: '', body: 'figtree:800', serif: 'playfair-display:700', mono: 'jetbrains-mono:700', slab: 'alfa-slab-one:400', script: 'great-vibes:400',
  geometric: 'poppins:700', humanist: 'lato:700', grotesque: 'bricolage-grotesque:800', condensed: 'anton:400',
  thin: 'poppins:100', light: 'poppins:300', medium: 'poppins:500', heavy: 'poppins:900', serifthin: 'playfair-display:400', serifblack: 'playfair-display:900',
};
export type FaceName = keyof typeof FACES;

const open = new Map<FaceName, Face>();
function load(name: FaceName): Face {
  const had = open.get(name);
  if (had) return had;
  const [slug, weight] = name === 'brand' ? [displayFont.toLowerCase().replace(/\s+/g, '-')] : FACES[name].split(':');
  const need = createRequire(import.meta.url);
  let dir: string;
  try { dir = dirname(need.resolve(`@fontsource/${slug}/package.json`)); }
  catch { throw new Error(`Missing font ${slug}. Run: npm i -w @motion-lingo/loops @fontsource/${slug}`); }
  const file = (weight ? [weight] : [800, 700, 600, 400]).map(w => join(dir, 'files', `${slug}-latin-${w}-normal.woff`)).find(existsSync)!;
  const b = readFileSync(file), face = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) as Face;
  open.set(name, face);
  return face;
}

export interface Letter { ch: string; /** Left edge, from the start of the word. */ x: number; w: number; /** Outline with 0,0 at the letter's bottom middle. */ d: string }
/** Each letter on its own, for animating one at a time. */
export function letters(text: string, size: number, tracking = 0, font: FaceName = 'brand'): { list: Letter[]; width: number } {
  const face = load(font), k = size / face.unitsPerEm;
  let x = 0;
  const list = [...text].map((ch, i, all) => {
    const g = face.charToGlyph(ch), w = g.advanceWidth * k;
    const out = { ch, x, w, d: g.getPath(-w / 2, 0, size).toPathData(1) };
    x += w + (i < all.length - 1 ? face.getKerningValue(g, face.charToGlyph(all[i + 1])) * k + tracking : 0);
    return out;
  });
  return { list, width: x };
}
