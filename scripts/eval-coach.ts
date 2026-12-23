// Scores the coach on research/eval/cases.txt. Run: npm run eval  (add -- --misses to list every miss)
// strict  = an expected term is the top pick of some phrase
// loose   = an expected term is among the options offered
// false alarm = a suggestion on a plain sentence, or an unwanted term offered
import { readFileSync, writeFileSync } from 'node:fs';
import { guides, recipes, terms, triggers } from '../packages/catalog/src/index.ts';
import { find, padOptions } from '../packages/coach/src/index.ts';

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const index = new Map<string, Set<string>>();
const add = (k: string, id: string) => { const n = norm(k); if (!index.has(n)) index.set(n, new Set()); index.get(n)!.add(id); };
for (const t of terms) { add(t.id, t.id); add(t.name, t.id); for (const a of t.aliases) add(a, t.id); }
for (const r of recipes) add(r.goal, 'recipe:' + r.id);
const LEVEL = (process.argv.find(a => a.startsWith('--level='))?.slice(8) || 'balanced') as 'light' | 'balanced' | 'eager';
const FILE = process.argv.find(a => a.endsWith('.txt')) || 'research/eval/cases.txt';
const byIdT = new Map(terms.map(t => [t.id, t]));
/** The prompt already uses the term's own name or a 4+ letter synonym: the coach rightly stays quiet. */
const named = (id: string, p: string) => { const t = byIdT.get(id); if (!t) return false; const n = ' ' + norm(p) + ' '; return [t.name, ...t.aliases].map(norm).some(a => a.length >= 4 && n.includes(' ' + a + ' ')); };
const resolve = (name: string) => index.get(norm(name)) || null;

interface Case { prompt: string; expect: string[][]; unwanted: string[]; none: boolean; section: string; line: number }
const cases: Case[] = [], unknown: string[] = [], missingTerm: string[] = [];
let section = '';
readFileSync(FILE, 'utf8').split('\n').forEach((raw, i) => {
  const line = raw.trim();
  if (line.startsWith('## ')) { section = line.slice(3); return; }
  if (!line || line.startsWith('#')) return;
  const [prompt, exp = '', bad = ''] = line.split('|').map(s => s.trim());
  const none = exp === '-';
  const groupsRaw = none ? [] : exp.split(';').map(s => s.trim()).filter(Boolean).map(g => g.split('/').map(s => s.trim()).filter(Boolean));
  const expect = groupsRaw.map(g => g.flatMap(n => { const r = resolve(n); if (!r) unknown.push(`${i + 1}: ${n}`); return r ? [...r] : []; }));
  for (const [k, g] of expect.entries()) if (!g.length) missingTerm.push(`${i + 1}: ${groupsRaw[k]!.join(' / ')}`);
  const unwanted = bad.split(',').map(s => s.trim().replace(/^!/, '')).filter(Boolean).flatMap(n => { const r = resolve(n); if (!r) unknown.push(`${i + 1}: !${n}`); return r ? [...r] : []; });
  cases.push({ prompt: prompt!, expect: expect.filter(g => g.length), unwanted, none, section, line: i + 1 });
});

const showMisses = process.argv.includes('--misses');
const bySec = new Map<string, { n: number; strict: number; loose: number; groups: number; fa: number }>();
let groups = 0, strict = 0, loose = 0, plainN = 0, plainFA = 0, unwantedFA = 0, unwantedN = 0, extra = 0;
const misses: string[] = [];
for (const c of cases) {
  const hits = padOptions(find(c.prompt, terms, { triggers, recipes, guides, level: LEVEL, max: 4 }), terms, 4, [], triggers, c.prompt);
  const top = new Set(hits.flatMap(h => h.kind === 'recipe' ? ['recipe:' + h.recipe!.id] : h.terms.slice(0, 1).map(t => t.id)));
  const all = new Set(hits.flatMap(h => h.kind === 'recipe' ? ['recipe:' + h.recipe!.id, ...h.recipe!.phases.flatMap(p => p.items.map(([id]) => id!).filter(Boolean))] : h.terms.map(t => t.id)));
  const s = bySec.get(c.section) || { n: 0, strict: 0, loose: 0, groups: 0, fa: 0 };
  s.n++; bySec.set(c.section, s);
  const got = hits.map(h => `"${h.phrase}"→${h.kind === 'recipe' ? 'recipe:' + h.recipe!.id : h.kind === 'guide' ? 'guide:' + h.guide!.id : h.terms.map(t => t.id).join(',')}`).join('  ');
  if (c.none) { plainN++; if (hits.length) { plainFA++; s.fa++; misses.push(`FALSE ALARM [${c.line}] ${c.prompt}\n    got ${got}`); } }
  for (const g of c.expect) {
    groups++; s.groups++;
    if (g.some(id => named(id, c.prompt))) { strict++; s.strict++; loose++; s.loose++; continue; }
    if (g.some(id => top.has(id))) { strict++; s.strict++; loose++; s.loose++; continue; }
    if (g.some(id => all.has(id))) { loose++; s.loose++; misses.push(`OPTION ONLY [${c.line}] ${c.prompt}\n    want ${g.join('/')}\n    got ${got}`); continue; }
    misses.push(`MISS [${c.line}] ${c.prompt}\n    want ${g.join('/')}\n    got ${got || 'nothing'}`);
  }
  for (const u of c.unwanted) { unwantedN++; if (all.has(u)) { unwantedFA++; s.fa++; misses.push(`UNWANTED [${c.line}] ${c.prompt}\n    offered ${u}\n    got ${got}`); } }
  if (!c.none && c.expect.length) extra += Math.max(0, hits.length - c.expect.length);
}
const pct = (a: number, b: number) => b ? Math.round(1000 * a / b) / 10 + '%' : '-';
const lines = [
  `# Coach scores (${new Date().toISOString().slice(0, 10)})`,
  '', `${cases.length} prompts, ${groups} expected suggestions, ${plainN} plain sentences, ${unwantedN} unwanted-term checks. Level ${LEVEL}, 4 options.`, '',
  `| Measure | Score |`, `| --- | --- |`,
  `| Right term is the top pick | ${pct(strict, groups)} (${strict}/${groups}) |`,
  `| Right term is offered at all | ${pct(loose, groups)} (${loose}/${groups}) |`,
  `| Plain sentences with a wrong suggestion | ${pct(plainFA, plainN)} (${plainFA}/${plainN}) |`,
  `| Unwanted terms offered | ${pct(unwantedFA, unwantedN)} (${unwantedFA}/${unwantedN}) |`,
  '', '| Section | Prompts | Top pick | Offered | False alarms |', '| --- | --- | --- | --- | --- |',
  ...[...bySec].map(([k, s]) => `| ${k} | ${s.n} | ${pct(s.strict, s.groups)} | ${pct(s.loose, s.groups)} | ${s.fa} |`)
];
if (missingTerm.length) lines.push('', `Expected ideas with no term in the library yet (${missingTerm.length}, not counted above):`, ...missingTerm.map(u => '- line ' + u));
if (process.argv.includes('--names')) lines.push('', 'Names in cases.txt that match no term:', ...unknown.map(u => '- ' + u));
console.log(lines.join('\n'));
if (process.argv.includes('--write')) writeFileSync('research/eval/scores.md', lines.join('\n') + '\n');
if (showMisses) console.log('\n' + misses.join('\n'));
