/* Guides walk someone from a too-simple word ("make it bold") to precise wording:
   what kind -> how strong -> where it should show most. */
import type { Area, Guide, Strength, Term } from '@motion-lingo/catalog';

export interface GuidePicks { option: number; strength?: number; area?: number }
export interface GuideResult { text: string; terms: Term[] }

/** The areas worth offering for an option: those its terms actually cover, plus "Everywhere". */
export function guideAreas(option: Guide['options'][number], areas: Area[], byId: Map<string, Term>): [Area, number][] {
  return areas.map((a, k) => [a, k] as [Area, number])
    .filter(([a]) => !a.cats || option.terms.some(id => { const t = byId.get(id); return !!t && a.cats!.includes(t.cat); }));
}

export function buildGuide(guide: Guide, picks: GuidePicks, strength: Strength[], areas: Area[], byId: Map<string, Term>): GuideResult {
  const o = guide.options[picks.option];
  const st = strength[picks.strength ?? 1], ar = areas[picks.area ?? 0];
  let list = o.terms.map(id => byId.get(id)).filter((t): t is Term => !!t);
  if (ar.cats) { const f = list.filter(t => ar.cats!.includes(t.cat)); if (f.length) list = f; }
  list = list.slice(0, 3);
  const names = list.map(t => t.name.toLowerCase());
  const join = (a: string[]) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '');
  const text = o.phrase + (st.phrase ? ', ' + st.phrase : '') + (names.length ? ', using ' + join(names) : '');
  return { text, terms: list };
}
