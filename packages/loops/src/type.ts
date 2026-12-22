// Lettering as outlines, so a loop looks the same everywhere without loading a font.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import opentype from 'opentype.js';
import { displayFont } from './palette.ts';

interface Glyph { advanceWidth: number; getPath(x: number, y: number, size: number): { toPathData(dp: number): string } }
interface Face { unitsPerEm: number; charToGlyph(c: string): Glyph; getKerningValue(a: Glyph, b: Glyph): number }

function load(): Face {
  const slug = displayFont.toLowerCase().replace(/\s+/g, '-');
  const need = createRequire(import.meta.url);
  let dir: string;
  try { dir = dirname(need.resolve(`@fontsource/${slug}/package.json`)); }
  catch { throw new Error(`The brand font is ${displayFont}. Run: npm i -w @motion-lingo/loops @fontsource/${slug}`); }
  const file = [800, 700, 600, 400].map(w => join(dir, 'files', `${slug}-latin-${w}-normal.woff`)).find(existsSync)!;
  const b = readFileSync(file);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) as Face;
}
const face = load();

export interface Letter { ch: string; /** Left edge, from the start of the word. */ x: number; w: number; /** Outline with 0,0 at the letter's bottom middle. */ d: string }
/** Each letter on its own, for animating one at a time. */
export function letters(text: string, size: number, tracking = 0): { list: Letter[]; width: number } {
  const k = size / face.unitsPerEm;
  let x = 0;
  const list = [...text].map((ch, i, all) => {
    const g = face.charToGlyph(ch), w = g.advanceWidth * k;
    const out = { ch, x, w, d: g.getPath(-w / 2, 0, size).toPathData(1) };
    x += w + (i < all.length - 1 ? face.getKerningValue(g, face.charToGlyph(all[i + 1])) * k + tracking : 0);
    return out;
  });
  return { list, width: x };
}
