export * from './types.ts';
import { terms as coreTerms } from './terms.ts';
import { triggers as coreTriggers } from './triggers.ts';
import { libraryTerms, libraryTriggers, extraAliases, extraCues } from './library/index.ts';
import { plainCues } from './library/plain.ts';
import { asks, askProblems, plainWhenDetailed, questions } from './followups.ts';
import type { Term, Triggers } from './types.ts';
import { CATEGORIES } from './types.ts';

const order = new Map<string, number>(CATEGORIES.map((c, i) => [c, i]));
/** Every term: the hand-built core set first within each category, then the library. */
export const terms: Term[] = [...coreTerms, ...libraryTerms].sort((a, b) => order.get(a.cat)! - order.get(b.cat)!);
// Glossary spellings from research/sources, merged into each term's synonyms.
for (const t of terms) {
  const extra = extraAliases[t.id];
  if (!extra) continue;
  const have = new Set([t.name, ...t.aliases].map(a => a.toLowerCase()));
  t.aliases = [...t.aliases, ...extra.filter(a => !have.has(a.toLowerCase()))];
}
// Extra phrasings only add a term as another option on a phrase; they never decide the top pick.
for (const t of terms) { const c = extraCues[t.id]; if (c) t.alt = c; const pc = plainCues[t.id]; if (pc) t.cues = [...t.cues, ...pc]; }
for (const t of terms) { const a = asks[t.id]; if (a) t.asks = a; if (plainWhenDetailed.has(t.id)) t.plainAdd = true; }
export { asks, askProblems, questions };
export const triggers: Triggers = { ...coreTriggers, terms: { ...coreTriggers.terms, ...libraryTriggers } };
export { coreTerms };
export { recipes } from './recipes.ts';
export { guides, strength, areas } from './guides.ts';
export { sources } from './sources.ts';
export { spices, spiceLimit, spiceMoods, spiceNegations, spiceStops } from './spice.ts';
export type { SpicePair, SpiceEffect } from './spice.ts';
