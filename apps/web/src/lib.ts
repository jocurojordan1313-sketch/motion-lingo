import { questions, terms, recipes, guides, triggers, strength, areas, sources, type Term } from '@motion-lingo/catalog';
import type { MediaManifest } from '@motion-lingo/brand';
import { slotHTML, toast } from '@motion-lingo/brand';

export { questions, terms, recipes, guides, triggers, strength, areas, sources };
export const byId = new Map<string, Term>(terms.map(t => [t.id, t]));
export const cats = [...new Set(terms.map(t => t.cat))];

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Categories whose examples are sounds, not videos. */
export const AUDIO_CATS = new Set<string>(['Sound effects', 'Music and rhythm']);
/** A media slot for a term (a labeled square until media.json has its video or sound). */
export const slot = (t: Term | undefined, size: '' | 'sm' = '') =>
  (t ? slotHTML(t.id, t.name, size, AUDIO_CATS.has(t.cat) ? 'audio' : 'video') : '');

export const termLink = (t: Term) => `#/term/${t.id}`;

export const media: { value: MediaManifest } = { value: {} };

export async function copy(text: string, label: string) {
  try { await navigator.clipboard.writeText(text); toast(`${label} copied`); }
  catch { toast('Copy was blocked here. Select the text and copy it by hand.'); }
}

const KEY = 'motion-lingo:v2';
export function load<T>(k: string, fallback: T): T {
  try { const all = JSON.parse(localStorage.getItem(KEY) || '{}'); return k in all ? all[k] : fallback; } catch { return fallback; }
}
export function save(k: string, v: unknown) {
  try { const all = JSON.parse(localStorage.getItem(KEY) || '{}'); all[k] = v; localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
}

/** Terms connected to t: its own related list, terms it shares a recipe or guide option with, then same-category neighbors. */
export function relatedTerms(t: Term, n = 8): Term[] {
  const score = new Map<string, number>();
  const add = (id: string | null | undefined, pts: number) => { if (id && id !== t.id && byId.has(id)) score.set(id, (score.get(id) || 0) + pts); };
  (t.related || []).forEach(id => add(id, 5));
  for (const r of recipes) {
    const ids = r.phases.flatMap(p => p.items.map(i => i[0]));
    if (ids.includes(t.id)) ids.forEach(id => add(id, 2));
  }
  for (const g of guides) for (const o of g.options) if (o.terms.includes(t.id)) o.terms.forEach(id => add(id, 2));
  for (const x of terms) if (x.related?.includes(t.id)) add(x.id, 3);
  return [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => byId.get(id)!);
}

/** Turn a cue regex into something readable ("squish(es|ed)?" -> "squish…"). */
export function readable(p: string): string {
  return p.replace(/\\b|\\s\+|\\s\*/g, ' ').replace(/\(\?:/g, '(').replace(/\[[^\]]*\]\??/g, '').replace(/\([^()]*\|[^()]*\)\??/g, m => m.slice(1, m.lastIndexOf(')')).split('|')[0])
    .replace(/[\\^$?*+(){}|]/g, '').replace(/\.\{\d*,?\d*\}|\.\*/g, ' … ').replace(/\s+/g, ' ').trim();
}
