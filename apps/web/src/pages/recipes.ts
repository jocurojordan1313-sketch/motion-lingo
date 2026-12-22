import { byId, esc, recipes, slot, termLink } from '../lib.ts';

export function renderRecipes(main: HTMLElement, hash: string): () => void {
  main.innerHTML = `
  <div class="wrap">
    <div class="hero"><div class="eyebrow">Recipes</div><h1>Feelings, broken into techniques.</h1>
      <p>When you write "make the hit feel hard", the coach offers the whole recipe: every beat a pro would layer to sell that feeling.</p></div>
    ${recipes.map((r, k) => `<details class="fold" id="${esc(r.id)}"${k === 0 || r.id === hash ? ' open' : ''}><summary>${esc(r.goal)}<span>${esc(r.medium)}</span></summary><div class="stack">
      ${r.phases.map(ph => `<div class="rphase"><h4>${esc(ph.name)}</h4><div class="ritems">${ph.items.map(([id, note]) => {
        const t = id ? byId.get(id) : undefined;
        const [title, ...rest] = note.split(':');
        return `<div class="ritem">${t ? slot(t, 'sm') : '<div class="nodemo">no term yet</div>'}<div>${t ? `<a href="${termLink(t)}"><b>${esc(t.name)}</b></a>${esc(note)}` : `<b>${esc(title)}</b>${esc(rest.join(':').trim() || note)}`}</div></div>`;
      }).join('')}</div></div>`).join('')}</div></details>`).join('')}
  </div>`;
  if (hash) main.querySelector('#' + CSS.escape(hash))?.scrollIntoView({ block: 'start' });
  return () => {};
}
