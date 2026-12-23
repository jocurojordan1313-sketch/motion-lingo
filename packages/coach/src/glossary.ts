/* One-line meanings for the terms in a prompt, for models that may not know rarer terms (small or local models).
   Added under the prompt, written or Compact, when the writer turns it on. */
import type { Term } from '@motion-lingo/catalog';

export const GLOSSARY_HEAD = 'What these terms mean:';

/** "Squash and stretch: The object flattens on impact and stretches when moving fast." one per line, in order. */
export function glossary(used: Term[], opts: { head?: boolean } = {}): string {
  const seen = new Set<string>(), lines: string[] = [];
  for (const t of used) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    lines.push(`- ${t.name.replace(/\s*\(.*?\)\s*$/, '')}: ${t.desc}`);
  }
  if (!lines.length) return '';
  return (opts.head === false ? [] : [GLOSSARY_HEAD]).concat(lines).join('\n');
}

/** Adds the glossary under a prompt, separated by a blank line. */
export const withGlossary = (prompt: string, used: Term[]) => { const g = glossary(used); return g ? prompt.trimEnd() + '\n\n' + g : prompt; };
