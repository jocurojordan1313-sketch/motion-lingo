export * from './types.ts';
import { terms as coreTerms } from './terms.ts';
import { triggers as coreTriggers } from './triggers.ts';
import { libraryTerms, libraryTriggers, extraAliases } from './library/index.ts';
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
export const triggers: Triggers = { ...coreTriggers, terms: { ...coreTriggers.terms, ...libraryTriggers } };
export { coreTerms };
export { recipes } from './recipes.ts';
export { guides, strength, areas } from './guides.ts';
export { sources } from './sources.ts';
