// The order the remaining terms get their loops: terms the coach reaches for first, then one
// category at a time so shared props get reused. Written to packages/loops/QUEUE.md.
import { CATEGORIES, guides, recipes, terms, type Term } from '../packages/catalog/src/index.ts';

const SIZE = 60;
export function queue(done: Set<string>): { name: string; terms: Term[] }[] {
  const often = new Set([...recipes.flatMap(r => r.phases.flatMap(p => p.items.map(([id]) => id))), ...guides.flatMap(g => g.options.flatMap(o => o.terms))]);
  const left = terms.filter(t => !done.has(t.id)), first = left.filter(t => often.has(t.id));
  const chunks = (name: string, list: Term[]) => { const n = Math.ceil(list.length / SIZE); return Array.from({ length: n }, (_, i) => ({ name: n > 1 ? `${name}, part ${i + 1} of ${n}` : name, terms: list.filter((_, j) => Math.floor((j * n) / list.length) === i) })); };
  return [...chunks('Terms the coach suggests most', first), ...CATEGORIES.flatMap(c => chunks(c, left.filter(t => t.cat === c && !often.has(t.id))))];
}
export function queueMarkdown(done: Set<string>): string {
  const q = queue(done);
  return `# Loop queue\n\n${done.size} of ${terms.length} terms have a loop. ${terms.length - done.size} are queued in ${q.length} batches.\n\nWritten by \`npm run loops\`. Terms added to the library join the queue on the next run.\n\n`
    + q.map((b, i) => `## ${i + 1}. ${b.name} (${b.terms.length})\n\n${b.terms.map(t => `${t.name} \`${t.id}\``).join(', ')}\n`).join('\n');
}
