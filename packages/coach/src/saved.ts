/* Saved words (Pro): a term, a spiced-up set or a recipe tied to a word, so using the word again brings it along.
   Plain data and plain matching, no AI: any app can store the list and run the same steps. */
import type { Recipe, Term } from '@motion-lingo/catalog';
import { spiceNegations } from '@motion-lingo/catalog';
import { recipeClause, type RecipeChoice } from './find.ts';
import { bracketed, extraWording, has, leadWording, spiced } from './spice.ts';

export interface SavedWord {
  id: string;
  /** Any of these brings it along: a word, or several words in a row. */
  words: string[];
  /** Term ids. The first leads, the rest follow after "plus". Empty for a recipe. */
  terms: string[];
  recipe?: { id: string } & RecipeChoice;
  /** Switched off: kept, but not applied. */
  off?: boolean;
}
export interface SavedUse { saved: SavedWord; start: number; end: number; add: string }

/** What a saved word adds after it, or '' when its terms are gone from the catalog. */
export function savedText(s: SavedWord, terms: Term[], recipes: Recipe[]): string {
  if (s.recipe) { const r = recipes.find(x => x.id === s.recipe!.id); return r ? ` (${recipeClause(r, terms, { intensity: 3, ...s.recipe })})` : ''; }
  const [lead, ...rest] = s.terms.map(id => terms.find(t => t.id === id)).filter((t): t is Term => !!t);
  return lead ? spiced(leadWording(lead), rest.map(extraWording)) : '';
}

/** "Title, big logo ,title" -> ["title", "big logo"] */
export const parseWords = (raw: string) => [...new Set(raw.split(/[,;\n]/).map(w => w.replace(/["“”]/g, '').replace(/\s+/g, ' ').trim().toLowerCase()).filter(Boolean))];

const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}_]/u.test(c);
/** Where a word is used on its own (a plural "s" is fine), outside brackets, not after "no" or "without". */
function firstUse(text: string, word: string): [number, number] | null {
  const low = text.toLowerCase();
  for (let at = low.indexOf(word); at >= 0; at = low.indexOf(word, at + 1)) {
    let end = at + word.length;
    if (low[end] === 's' && !isWord(low[end + 1])) end++;
    if (isWord(low[at - 1]) || isWord(low[end]) || low[at - 1] === '-' || low[end] === '-') continue;
    if (bracketed(text, at)) continue;
    const before = text.slice(0, at).split(/[.!?,;:\n]/).pop()!.trim().split(/\s+/).slice(-3).join(' ');
    if (has(spiceNegations, before)) continue;
    return [at, end];
  }
  return null;
}
/** Whether the text uses any of the saved words at all. */
export const usesSaved = (text: string, s: SavedWord) => s.words.some(w => firstUse(text, w));

/** The saved words this text uses and what to add after each, in text order. Each is applied once per prompt, at its
    first use; longer words win over shorter ones inside them. `done` lists ids that were already applied or undone.
    `typing` is where the writer's cursor is: a word that ends there may not be finished, so it waits. */
export function findSaved(text: string, saved: SavedWord[], terms: Term[], recipes: Recipe[], o: { done?: Iterable<string>; typing?: number } = {}): SavedUse[] {
  const done = new Set(o.done || []), found: SavedUse[] = [];
  for (const s of saved) {
    if (s.off || done.has(s.id)) continue;
    const add = savedText(s, terms, recipes);
    const at = s.words.map(w => firstUse(text, w)).filter((x): x is [number, number] => !!x && x[1] !== o.typing).sort((a, b) => a[0] - b[0] || b[1] - a[1])[0];
    // A word that already has something in brackets after it was dealt with by hand.
    if (!add || !at || /^\s*\(/.test(text.slice(at[1]))) continue;
    found.push({ saved: s, start: at[0], end: at[1], add });
  }
  found.sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const kept: SavedUse[] = [];
  for (const f of found) if (!kept.some(k => k.start < f.end && f.start < k.end)) kept.push(f);
  return kept.sort((a, b) => a.start - b.start);
}

/** The text with each saved word's wording added right after it. */
export function applySaved(text: string, uses: SavedUse[]): string {
  let out = text;
  for (const u of [...uses].sort((a, b) => b.end - a.end)) out = out.slice(0, u.end) + u.add + out.slice(u.end);
  return out;
}
