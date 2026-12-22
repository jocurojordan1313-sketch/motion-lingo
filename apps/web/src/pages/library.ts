import { cats, esc, load, save, slot, terms, termLink } from '../lib.ts';

const PAGE = 48;

export function renderLibrary(main: HTMLElement, params: URLSearchParams): () => void {
  let cat = params.get('cat') || load('cat', 'All');
  if (cat !== 'All' && !cats.includes(cat as never)) cat = 'All';
  let shown = PAGE;
  main.innerHTML = `
  <div class="wrap">
    <div class="hero"><div class="eyebrow">Library</div><h1>${terms.length} terms, each with an example.</h1>
      <p>Search by the proper name or by how you would describe it. "Shaky camera", "freeze on hit" and "letters one by one" all work.</p></div>
    <div class="toolbar"><input class="field" id="q" type="search" placeholder="Search a term or describe it" aria-label="Search terms" value="${esc(params.get('q') || load('q', ''))}"><span class="muted small" id="count"></span></div>
    <div class="chips" id="chips"></div>
    <div class="grid" id="grid"></div>
    <div class="more"><button class="btn" id="more" type="button" hidden>Show more</button></div>
  </div>`;
  const $ = (id: string) => main.querySelector<HTMLElement>('#' + id)!;
  const q = $('q') as HTMLInputElement;
  const hay = new Map(terms.map(t => [t.id, [t.name, t.cat, t.desc, t.snippet, ...t.aliases, ...t.tools, ...t.cues, ...(t.goals || [])].join(' ').toLowerCase().replace(/[\\()?:|[\]+*]/g, ' ')]));

  const drawChips = () => {
    $('chips').innerHTML = ['All', ...cats].map(c => `<button class="chip" type="button" aria-pressed="${c === cat}" data-c="${esc(c)}">${esc(c)} <span class="muted">${c === 'All' ? terms.length : terms.filter(t => t.cat === c).length}</span></button>`).join('');
  };
  const drawGrid = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    const list = terms.filter(t => (cat === 'All' || t.cat === cat) && words.every(w => hay.get(t.id)!.includes(w)));
    $('count').textContent = `${list.length} of ${terms.length} terms`;
    $('grid').innerHTML = list.length ? list.slice(0, shown).map((t, i) => `
      <a class="card card--hover tcard enter" style="--i:${i % PAGE}" href="${termLink(t)}">
        ${slot(t)}
        <div class="cat">${esc(t.cat)}</div>
        <h3>${esc(t.name)}</h3>
        <p>${esc(t.desc)}</p>
      </a>`).join('') : '<div class="empty">No terms match. Try fewer words, or switch the category to All.</div>';
    $('more').hidden = list.length <= shown;
  };
  $('chips').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.chip'); if (!b) return;
    cat = b.dataset.c!; shown = PAGE; save('cat', cat); drawChips(); drawGrid();
  });
  q.addEventListener('input', () => { shown = PAGE; save('q', q.value); drawGrid(); });
  $('more').addEventListener('click', () => { shown += PAGE; drawGrid(); });
  drawChips(); drawGrid();
  return () => {};
}
