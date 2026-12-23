import { triggers } from '@motion-lingo/catalog';
import { copy, byId, esc, questions, readable, recipes, relatedTerms, slot, terms, termLink, guides } from '../lib.ts';

export function renderTerm(main: HTMLElement, id: string): () => void {
  const t = byId.get(id);
  if (!t) {
    main.innerHTML = `<div class="wrap hero"><h1>No term called “${esc(id)}”.</h1><p><a href="#/library">Back to the library</a></p></div>`;
    return () => {};
  }
  const trig = triggers.terms[t.id] || {};
  const list = terms.filter(x => x.cat === t.cat);
  const i = list.indexOf(t), prev = list[i - 1], next = list[i + 1];
  const inRecipes = recipes.filter(r => r.phases.some(p => p.items.some(it => it[0] === t.id)));
  const inGuides = guides.flatMap(g => g.options.filter(o => o.terms.includes(t.id)).map(o => `${g.word}: ${o.label}`));
  const rel = relatedTerms(t, 8);
  const tags = (xs: string[], cls = '') => xs.length ? `<div class="tags">${xs.map(x => `<span class="tag ${cls}">${esc(x)}</span>`).join('')}</div>` : '';
  const block = (title: string, body: string) => (body ? `<div><h2>${title}</h2>${body}</div>` : '');
  const medium = trig.medium || triggers.catMedium[t.cat] || [];
  main.innerHTML = `
  <div class="wrap">
    <div class="hero" style="padding-bottom:var(--space-3)"><a class="small muted" href="#/library?cat=${encodeURIComponent(t.cat)}">← ${esc(t.cat)}</a></div>
    <article class="term">
      <div class="term__media">${slot(t)}<p class="tiny muted" style="margin-top:var(--space-2)">Term id <code>${esc(t.id)}</code></p></div>
      <div class="stack" style="gap:var(--space-5)">
        <div class="stack"><div class="cat">${esc(t.cat)}</div><h1>${esc(t.name)}</h1><p class="term__desc">${esc(t.desc)}</p></div>
        <div class="stack"><div class="snip">${esc(t.snippet)}</div><div class="row"><button class="btn btn--primary btn--sm" id="cp" type="button">Copy prompt snippet</button>${t.learn ? `<a class="btn btn--ghost btn--sm" href="${esc(t.learn)}" target="_blank" rel="noopener">Watch explainers</a>` : ''}</div></div>
        <div class="kv">
          ${block('Also called', tags(t.aliases))}
          ${block('The coach suggests it when you write', tags(t.cues.map(readable)))}
          ${block('Helps you', tags((t.goals || []).map(readable)))}
          ${block('More likely when the prompt mentions', tags((trig.ctx || []).map(readable)))}
          ${block('Not suggested when the sentence mentions', tags((trig.not || []).map(readable), 'tag--no'))}
          ${block('Good to add', tags((t.asks || []).map(id => questions[id]!.ask)))}
          ${block('Best for', tags(medium.map(m => (m === 'ui' ? 'UI' : m))))}
          ${block('Used in', tags(t.tools))}
          ${block('Part of these recipes', inRecipes.length ? `<div class="tags">${inRecipes.map(r => `<a class="tag" href="#/recipes#${esc(r.id)}">${esc(r.goal)}</a>`).join('')}</div>` : '')}
          ${block('Offered when you write a vague word', tags(inGuides))}
          ${block('Works with', rel.length ? `<div class="related">${rel.map(r => `<a href="${termLink(r)}">${slot(r, 'sm')}${esc(r.name)}</a>`).join('')}</div>` : '')}
        </div>
      </div>
    </article>
    <nav class="pager" aria-label="More in ${esc(t.cat)}">
      ${prev ? `<a class="btn btn--ghost" href="${termLink(prev)}" data-dir="back">← ${esc(prev.name)}</a>` : '<span></span>'}
      ${next ? `<a class="btn btn--ghost" href="${termLink(next)}">${esc(next.name)} →</a>` : ''}
    </nav>
  </div>`;
  main.querySelector('#cp')!.addEventListener('click', () => copy(t.snippet, 'Snippet'));
  return () => {};
}
