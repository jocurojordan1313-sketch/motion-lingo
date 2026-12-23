// Checks the term catalog: unique ids, valid categories, regexes that compile, links that resolve,
// and no suggestions on plain sentences that have nothing to do with motion.
// Run: npm run validate
import { CATEGORIES, areas, askProblems, asks, guides, questions, recipes, spiceMoods, spiceNegations, spices, terms, triggers } from '../packages/catalog/src/index.ts';
import { find, findSpice, namedTerms } from '../packages/coach/src/index.ts';

const errors: string[] = [], warnings: string[] = [];
const ids = new Set<string>();
const names = new Map<string, string>();
const re = (src: string, where: string) => { try { new RegExp('\\b(?:' + src + ')\\b', 'gi'); } catch (e) { errors.push(`${where}: bad regex /${src}/ (${(e as Error).message})`); } };

for (const t of terms) {
  if (ids.has(t.id)) errors.push(`duplicate id: ${t.id}`);
  ids.add(t.id);
  const n = t.name.toLowerCase();
  if (names.has(n)) errors.push(`duplicate name: ${t.name} (${names.get(n)} and ${t.id})`);
  names.set(n, t.id);
  if (!/^[a-z0-9]+$/.test(t.id)) errors.push(`id should be lowercase letters and digits: ${t.id}`);
  if (!CATEGORIES.includes(t.cat)) errors.push(`${t.id}: unknown category ${t.cat}`);
  if (!t.desc || t.desc.length < 20) errors.push(`${t.id}: description missing or too short`);
  if (!t.aliases.length) warnings.push(`${t.id}: no synonyms (aliases)`);
  if (!t.cues.length && !t.goals?.length) warnings.push(`${t.id}: no cues or goals, the coach can never suggest it`);
  t.cues.forEach(c => re(c, `${t.id} cue`));
  t.goals?.forEach(c => re(c, `${t.id} goal`));
}
for (const t of terms) for (const r of t.related || []) if (!ids.has(r)) errors.push(`${t.id}: related term "${r}" does not exist`);
for (const [id, tr] of Object.entries(triggers.terms)) {
  if (!ids.has(id)) errors.push(`triggers for unknown term ${id}`);
  tr.ctx?.forEach(c => re(c, `${id} ctx`));
  tr.not?.forEach(c => re(c, `${id} not`));
  tr.pairs?.forEach(([a, b]) => [...a, ...b].forEach(c => re(c, `${id} pair`)));
}
for (const c of CATEGORIES) if (!(c in triggers.catMedium)) errors.push(`catMedium missing ${c}`);
for (const r of recipes) for (const p of r.phases) for (const [id] of p.items) if (id && !ids.has(id)) errors.push(`recipe ${r.id}: unknown term ${id}`);
for (const g of guides) for (const o of g.options) for (const id of o.terms) if (!ids.has(id)) errors.push(`guide ${g.id}: unknown term ${id}`);
for (const p of spices) {
  if (spices.filter(x => x.id === p.id).length > 1) errors.push(`duplicate spice pair: ${p.id}`);
  for (const e of p.effects) if (!ids.has(e.term)) errors.push(`spice ${p.id}: unknown term ${e.term}`);
  [...p.cues, ...(p.not || [])].forEach(c => re(c, `spice ${p.id}`));
}
[...spiceMoods.calm, ...spiceMoods.loud, ...spiceNegations].forEach(c => re(c, 'spice words'));
for (const a of areas) for (const c of a.cats || []) if (!CATEGORIES.includes(c)) errors.push(`area ${a.label}: unknown category ${c}`);

// Follow-up questions: every id resolves, wording has its blanks, patterns compile.
errors.push(...askProblems);
const usedQ = new Set<string>();
for (const [id, qs] of Object.entries(asks)) {
  if (!ids.has(id)) errors.push(`follow-ups for unknown term ${id}`);
  if (qs.length > 3) errors.push(`${id}: more than three follow-up questions`);
  for (const x of qs) { usedQ.add(x); if (!questions[x]) errors.push(`${id}: unknown follow-up question ${x}`); }
}
for (const q of Object.values(questions)) {
  if (!usedQ.has(q.id)) warnings.push(`follow-up question ${q.id} is not used by any term`);
  if (!q.say.includes('{x}') && !(q.say.includes('{a}') && q.say.includes('{b}'))) errors.push(`question ${q.id}: "say" needs {x}, or {a} and {b}`);
  if (!q.ask.endsWith('?')) errors.push(`question ${q.id}: "ask" should be a question`);
  if (!q.options.length && !q.placeholder) errors.push(`question ${q.id}: needs options or a placeholder`);
  q.have?.forEach(p => { try { new RegExp(p, 'i'); } catch { errors.push(`question ${q.id}: bad regex /${p}/`); } if (/\(\?<?[=!]|\\[1-9]/.test(p)) errors.push(`question ${q.id}: no lookaround or backreferences /${p}/`); });
}

// Plain sentences that should never trigger a suggestion, even at the eager level.
const PLAIN = [
  'Please send the invoice by Friday and copy the finance team.',
  'Fix the email bounce rate and make the background music fade into silence.',
  'Our quarterly revenue grew and the meeting moved to Tuesday.',
  'I need a recipe for banana bread with less sugar.',
  'The server returns a 404 when the user logs in from Safari.',
  'Book a table for two at seven and remind me to call mom.',
];
for (const s of PLAIN) {
  for (const h of findSpice(s, spices, terms, { triggers })) errors.push(`spice false positive on "${s}": ${h.phrase} -> ${h.pair.id}`);
  const hits = find(s, terms, { triggers, recipes, guides, level: 'eager', meaning: false }); // cue patterns only; meaning matches are scored in research/eval (npm run eval)
  const named = namedTerms(s, terms, questions);
  if (named.length) errors.push(`follow-up on plain sentence "${s}": ${named.map(n => n.term.id).join(', ')}`);
  if (hits.length) errors.push(`false positive on "${s}": ${hits.map(h => `${h.phrase} -> ${h.recipe?.id || h.guide?.id || h.terms.map(t => t.id).join('/')}`).join(', ')}`);
}

const byCat = CATEGORIES.map(c => `${c} ${terms.filter(t => t.cat === c).length}`).join(' · ');
console.log(`${terms.length} terms, ${terms.reduce((a, t) => a + t.aliases.length, 0)} synonyms, ${terms.reduce((a, t) => a + t.cues.length + (t.goals?.length || 0), 0)} cues and goals, ${terms.reduce((a, t) => a + (t.related?.length || 0), 0)} links`);
console.log(byCat);
if (warnings.length) console.log(`\n${warnings.length} warnings:\n  ` + warnings.join('\n  '));
if (errors.length) { console.error(`\n${errors.length} errors:\n  ` + errors.join('\n  ')); process.exit(1); }
console.log('\nCatalog OK');
