/* Chamotion Lingo coach for any prompt box (Bin Wizard, a browser extension, any web app).
   attachCoach(textarea, { panel }) highlights vague wording in the textarea and fills `panel` with suggestion cards.
   Picking a suggestion rewrites the prompt around the writer's own words. No framework, no network:
   everything runs in the page. Colors and fonts come from the host's CSS variables (see coach-ui.css). */
import { areas, guides as allGuides, questions, recipes as allRecipes, strength, terms as allTerms, triggers, type Term } from '@motion-lingo/catalog';
import {
  INTENSITY, LEVELS, apply, buildContext, buildGuide, detailText, find, guideAreas, padOptions, parseHandoff, projectPicks, questionsForHit, recipeClause, weave, weaveRecipe,
  type Answers, type Hit, type Level, type Project, type ProjectContext, type RecipeChoice
} from '@motion-lingo/coach';
import { followUpsHTML, wireFollowUps } from './followups.ts';

export type { Hit, Level, Project, Term };
export { LEVELS };

export interface CoachOptions {
  /** Element the suggestion cards are drawn into. */
  panel: HTMLElement;
  /** How picky: 'light', 'balanced' (default) or 'eager'. */
  level?: Level;
  /** The host's project: brief, style guide, medium, moods, things to avoid. */
  project?: Project | null;
  /** Handoff documents from AI agent projects (markdown or JSON text). Only their creative sections are used. */
  handoffs?: string[];
  /** Most term options per phrase (default 4). */
  options?: number;
  /** Underline phrases in the textarea itself (default true). Set false if the host draws its own. */
  highlight?: boolean;
  /** HTML for a term's demo. Default: a labeled square the host can fill with a video. */
  renderMedia?: (term: Term) => string;
  /** Link for a term's title, e.g. the Chamotion Lingo term page. Return null for no link. */
  termUrl?: (term: Term) => string | null;
  /** Called after the coach rewrites the prompt, with the new text. The textarea also gets an 'input' event. */
  onChange?: (text: string) => void;
  /** Called with the current suggestions after every analysis. */
  onHits?: (hits: Hit[]) => void;
  /** Milliseconds to wait after typing before analysing (default 120). */
  debounce?: number;
}

export interface CoachHandle {
  /** Analyse the textarea again now. */
  update(): void;
  setLevel(level: Level): void;
  setProject(project: Project | null, handoffs?: string[]): void;
  /** The current suggestions. */
  hits(): Hit[];
  /** Put every first pick into the prompt (recipes with their current steps and intensity). */
  applyAll(): void;
  /** Remove everything the coach added to the page. */
  destroy(): void;
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const short = (p: string) => (p.length > 28 ? p.slice(0, 26).trimEnd() + '…' : p);
const defaultMedia = (t: Term) => `<div class="cl-media" data-term="${esc(t.id)}"><span>${esc(t.name)}</span></div>`;
const byId = new Map(allTerms.map(t => [t.id, t]));
const byName = new Map<string, Term>();
for (const t of allTerms) { byName.set(t.name.toLowerCase(), t); for (const a of t.aliases) if (!byName.has(a.toLowerCase())) byName.set(a.toLowerCase(), t); }
/** Styles the backdrop copies from the textarea so highlights line up with the text. */
const MIRROR = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight', 'textTransform', 'wordSpacing', 'textIndent',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'boxSizing', 'tabSize'] as const;

export function attachCoach(ta: HTMLTextAreaElement, opts: CoachOptions): CoachHandle {
  const panel = opts.panel, n = opts.options ?? 4, media = opts.renderMedia || defaultMedia;
  let level: Level = opts.level && LEVELS[opts.level] ? opts.level : 'balanced';
  let ctx: ProjectContext | null = null, picks: ReturnType<typeof projectPicks> = [];
  let hits: Hit[] = [], timer = 0;
  const choice = new Map<string, number>();
  const rstate = new Map<string, Required<Pick<RecipeChoice, 'skip' | 'extra' | 'intensity'>>>();
  const gstate = new Map<string, { option?: number; strength?: number; area?: number }>();
  const key = (m: Hit) => m.kind + ':' + m.phrase.toLowerCase();
  const rget = (m: Hit) => { const k = key(m); if (!rstate.has(k)) rstate.set(k, { skip: [], extra: [], intensity: 3 }); return rstate.get(k)!; };
  /** Follow-up answers per phrase and term. */
  const answers = new Map<string, Answers>();
  const aget = (m: Hit, t: Term) => { const k = key(m) + '|' + t.id; if (!answers.has(k)) answers.set(k, {}); return answers.get(k)!; };
  const asksFor = (m: Hit, t: Term) => questionsForHit(ta.value, m, t, questions, ctx);
  const details = (m: Hit, t: Term) => detailText(asksFor(m, t), aget(m, t));
  const picked = (m: Hit) => m.terms[Math.min(choice.get(key(m)) || 0, m.terms.length - 1)]!;
  panel.classList.add('cl-panel');

  // Highlights: a backdrop behind a transparent-background textarea, sharing its box and font.
  let wrap: HTMLElement | null = null, bd: HTMLElement | null = null, ro: ResizeObserver | null = null, oldBg = '';
  if (opts.highlight !== false) {
    wrap = document.createElement('div'); wrap.className = 'cl-wrap';
    bd = document.createElement('div'); bd.className = 'cl-bd'; bd.setAttribute('aria-hidden', 'true');
    ta.parentNode!.insertBefore(wrap, ta); wrap.append(bd, ta);
    const cs = getComputedStyle(ta);
    wrap.style.background = cs.backgroundColor; wrap.style.borderRadius = cs.borderRadius;
    for (const p of MIRROR) (bd.style as any)[p] = cs[p];
    bd.style.borderColor = 'transparent'; bd.style.borderStyle = 'solid';
    oldBg = ta.style.background; ta.style.background = 'transparent';
    ta.classList.add('cl-ta');
    ro = new ResizeObserver(() => { bd!.style.width = ta.offsetWidth + 'px'; bd!.style.height = ta.offsetHeight + 'px'; });
    ro.observe(ta);
  }
  const onScroll = () => { if (bd) bd.scrollTop = ta.scrollTop; };

  function setProject(p: Project | null, handoffs: string[] = []) {
    const docs = handoffs.map(h => parseHandoff(h).text).filter(Boolean);
    const brief = [p?.brief, p?.styleGuide, ...docs].filter(Boolean).join('\n\n');
    if (!p && !docs.length) { ctx = null; picks = []; return; }
    ctx = buildContext({ ...(p || {}), brief, styleGuide: '' }, allTerms);
    picks = projectPicks(ctx, allTerms);
  }
  setProject(opts.project || null, opts.handoffs);

  function analyse() {
    const text = ta.value;
    hits = padOptions(find(text, allTerms, { triggers, recipes: allRecipes, guides: allGuides, level, project: ctx, projectPicks: picks, max: n }), allTerms, n, ctx?.avoid, triggers, text);
    drawBackdrop(); drawPanel(); opts.onHits?.(hits);
  }
  function drawBackdrop() {
    if (!bd) return;
    const text = ta.value; let html = '', at = 0;
    hits.forEach((m, i) => { html += esc(text.slice(at, m.start)) + `<mark class="cl-hl cl-hl--${m.kind}" data-i="${i}">${esc(m.phrase)}</mark>`; at = m.end; });
    bd.innerHTML = html + esc(text.slice(at)) + (text.endsWith('\n') ? ' ' : '');
    bd.scrollTop = ta.scrollTop;
  }
  function title(t: Term) { const u = opts.termUrl?.(t); return u ? `<a class="cl-title" href="${esc(u)}" target="_blank" rel="noopener">${esc(t.name)}</a>` : `<div class="cl-title">${esc(t.name)}</div>`; }
  const lead = (m: Hit) => (m.kind === 'goal' ? `To <q>${esc(m.phrase)}</q>, try` : m.kind === 'pair' ? `<q>${esc(m.phrase)}</q> sounds like` : `<q>${esc(m.phrase)}</q> could be`);

  function termCard(m: Hit, i: number) {
    const j = Math.min(choice.get(key(m)) || 0, m.terms.length - 1), t = m.terms[j]!;
    const alts = m.terms.length > 1 ? `<div class="cl-alts">${m.terms.map((x, k) => `<button type="button" class="cl-chip" data-pick="${i}" data-j="${k}" aria-pressed="${k === j}">${esc(x.name)}</button>`).join('')}</div>` : '';
    return `<div class="cl-card cl-card--${m.kind}" data-i="${i}"><div class="cl-lead">${lead(m)}</div>${alts}${media(t)}${title(t)}
      <details class="cl-more"><summary>More details</summary><p>${esc(t.desc)}</p>
        <div class="cl-small"><b>Why it fits:</b> ${esc((m.why[j] || []).join(' · ') || 'It matches your wording.')}</div>
        ${t.aliases.length ? `<div class="cl-small"><b>Also called:</b> ${esc(t.aliases.slice(0, 6).join(', '))}</div>` : ''}
        <div class="cl-small"><b>Example prompt:</b> ${esc(t.snippet)}</div></details>
      ${followUpsHTML(asksFor(m, t), aget(m, t), String(i), 'cl-chip')}
      <div class="cl-res"><div>Your prompt would say: <q>${esc(weave(m.phrase, m, t, details(m, t)))}</q></div><button type="button" class="cl-btn" data-use="${i}">Add to “${esc(short(m.phrase))}”</button></div></div>`;
  }
  function recipeCard(m: Hit, i: number) {
    const r = m.recipe!, st = rget(m);
    const item = ([id, note]: [string | null, string]) => {
      const t = id ? byId.get(id) : undefined; if (!t) return '';
      const off = st.skip.includes(t.id);
      return `<div class="cl-step${off ? ' is-off' : ''}"><div><b>${esc(t.name)}</b> ${esc(note)}</div><button type="button" class="cl-x" data-rtoggle="${esc(t.id)}" aria-label="${off ? 'Add back' : 'Remove'} ${esc(t.name)}">${off ? '+' : '×'}</button></div>`;
    };
    const extra = st.extra.map(id => byId.get(id)).filter((t): t is Term => !!t)
      .map(t => `<div class="cl-step"><div><b>${esc(t.name)}</b> ${esc(t.desc)}</div><button type="button" class="cl-x" data-rdrop="${esc(t.id)}" aria-label="Remove ${esc(t.name)}">×</button></div>`).join('');
    return `<div class="cl-card cl-card--recipe" data-i="${i}"><div class="cl-lead">A recipe for <q>${esc(m.phrase)}</q></div><div class="cl-title">${esc(r.goal)}</div>
      ${r.phases.map(ph => `<div class="cl-phase"><div class="cl-phase__name">${esc(ph.name)}</div>${ph.items.map(item).join('')}</div>`).join('')}
      <div class="cl-phase"><div class="cl-phase__name">Your additions</div>${extra}<div class="cl-add"><input type="text" class="cl-input" data-radd="${i}" placeholder="Add a step, like dutch angle" aria-label="Add a step"><button type="button" class="cl-btn cl-btn--ghost" data-raddgo="${i}">Add</button></div></div>
      <label class="cl-int"><span><b>Intensity</b> <i>${esc(INTENSITY[st.intensity - 1])}</i></span><input type="range" min="1" max="5" step="1" value="${st.intensity}" data-rint="${i}"></label>
      <div class="cl-res"><div>Your prompt would say: <q>${esc(m.phrase)} (${esc(recipeClause(r, allTerms, st))})</q></div><button type="button" class="cl-btn" data-rec="${i}">Add to “${esc(short(m.phrase))}”</button></div></div>`;
  }
  function guideCard(m: Hit, i: number) {
    const g = m.guide!, st = gstate.get(key(m)) || {};
    const btn = (step: string, v: number, label: string, on: boolean) => `<button type="button" class="cl-chip" data-g="${i}" data-step="${step}" data-v="${v}" aria-pressed="${on}">${esc(label)}</button>`;
    let h = `<div class="cl-card cl-card--guide" data-i="${i}"><div class="cl-lead"><q>${esc(m.phrase)}</q> could mean a few things.</div><div class="cl-small"><b>What kind of ${esc(g.word)}?</b></div><div class="cl-alts">${g.options.map((o, k) => btn('option', k, o.label, st.option === k)).join('')}</div>`;
    if (st.option != null) {
      const o = g.options[st.option]!;
      h += `<div class="cl-small"><b>How strong?</b></div><div class="cl-alts">${strength.map((x, k) => btn('strength', k, x.label, (st.strength ?? 1) === k)).join('')}</div>
        <div class="cl-small"><b>Where should it show most?</b></div><div class="cl-alts">${guideAreas(o, areas, byId).map(([a, k]) => btn('area', k, a.label, (st.area ?? 0) === k)).join('')}</div>`;
      const r = buildGuide(g, { option: st.option, strength: st.strength, area: st.area }, strength, areas, byId);
      h += `<div class="cl-res"><div>Your prompt would say: <q>${esc(m.phrase)} (${esc(r.text)})</q></div><button type="button" class="cl-btn" data-guse="${i}">Use this</button></div>`;
    }
    return h + '</div>';
  }
  const card = (m: Hit, i: number) => (m.kind === 'recipe' ? recipeCard(m, i) : m.kind === 'guide' ? guideCard(m, i) : termCard(m, i));
  function drawPanel() {
    const open = new Set([...panel.querySelectorAll<HTMLDetailsElement>('.cl-more[open]')].map(d => d.closest<HTMLElement>('.cl-card')!.dataset.i));
    panel.innerHTML = hits.length ? hits.map(card).join('') : '<div class="cl-empty">Write what you want to see. Vague motion, camera or sound wording gets a suggestion here.</div>';
    for (const i of open) panel.querySelector(`.cl-card[data-i="${i}"] .cl-more`)?.setAttribute('open', '');
  }
  function redraw(i: number) {
    const old = panel.querySelector<HTMLElement>(`.cl-card[data-i="${i}"]`); if (!old) return drawPanel();
    const wasOpen = !!old.querySelector('.cl-more[open]'), tmp = document.createElement('div');
    tmp.innerHTML = card(hits[i]!, i); const el = tmp.firstElementChild as HTMLElement;
    if (wasOpen) el.querySelector('.cl-more')?.setAttribute('open', '');
    old.replaceWith(el);
  }
  function rewrite(text: string) {
    ta.value = text; ta.dispatchEvent(new Event('input', { bubbles: true })); opts.onChange?.(text); clearTimeout(timer); analyse();
  }
  function addStep(i: number) {
    const input = panel.querySelector<HTMLInputElement>(`[data-radd="${i}"]`); if (!input) return;
    const q = input.value.trim().toLowerCase(); if (!q) return;
    const t = byName.get(q) || allTerms.find(x => x.name.toLowerCase().startsWith(q)) || allTerms.find(x => x.name.toLowerCase().includes(q));
    if (!t) { input.setCustomValidity('No term called “' + input.value.trim() + '”'); input.reportValidity(); return; }
    const st = rget(hits[i]!); if (!st.extra.includes(t.id)) st.extra.push(t.id); st.skip = st.skip.filter(x => x !== t.id);
    redraw(i); panel.querySelector<HTMLInputElement>(`[data-radd="${i}"]`)?.focus();
  }

  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (!b || !panel.contains(b)) return;
    const d = b.dataset, ci = +(b.closest<HTMLElement>('.cl-card')?.dataset.i ?? -1);
    if (d.pick != null) { choice.set(key(hits[+d.pick]!), +d.j!); redraw(+d.pick); return; }
    if (d.use != null) { const m = hits[+d.use]!, t = picked(m); rewrite(apply(ta.value, [{ hit: m, term: t, details: details(m, t) }])); return; }
    if (d.rtoggle != null) { const st = rget(hits[ci]!); st.skip = st.skip.includes(d.rtoggle) ? st.skip.filter(x => x !== d.rtoggle) : [...st.skip, d.rtoggle]; redraw(ci); return; }
    if (d.rdrop != null) { const st = rget(hits[ci]!); st.extra = st.extra.filter(x => x !== d.rdrop); redraw(ci); return; }
    if (d.raddgo != null) { addStep(+d.raddgo); return; }
    if (d.rec != null) { const m = hits[+d.rec]!; rewrite(weaveRecipe(ta.value, m, allTerms, rget(m))); return; }
    if (d.g != null) {
      const m = hits[+d.g]!, k = key(m), st = { ...(gstate.get(k) || {}) } as Record<string, number | undefined>;
      st[d.step!] = +d.v!; if (d.step === 'option') { st.strength ??= 1; st.area = 0; }
      gstate.set(k, st); redraw(+d.g); return;
    }
    if (d.guse != null) {
      const m = hits[+d.guse]!, st = gstate.get(key(m))!;
      const r = buildGuide(m.guide!, { option: st.option!, strength: st.strength, area: st.area }, strength, areas, byId);
      gstate.delete(key(m)); rewrite(ta.value.slice(0, m.start) + m.phrase + ' (' + r.text + ')' + ta.value.slice(m.end));
    }
  };
  const onKey = (e: KeyboardEvent) => { const el = e.target as HTMLElement; if (el.dataset?.radd != null && e.key === 'Enter') { e.preventDefault(); addStep(+el.dataset.radd); } };
  const onRange = (e: Event) => {
    const el = e.target as HTMLInputElement; if (el.dataset?.rint == null) { if (el.dataset?.radd != null) el.setCustomValidity(''); return; }
    const i = +el.dataset.rint, m = hits[i]!, st = rget(m); st.intensity = +el.value;
    const c = el.closest<HTMLElement>('.cl-card')!;
    c.querySelector('.cl-int i')!.textContent = INTENSITY[st.intensity - 1]!;
    c.querySelector('.cl-res q')!.textContent = m.phrase + ' (' + recipeClause(m.recipe!, allTerms, st) + ')';
  };
  const onInput = () => { drawBackdrop(); clearTimeout(timer); timer = window.setTimeout(analyse, opts.debounce ?? 120); };
  ta.addEventListener('input', onInput); ta.addEventListener('scroll', onScroll);
  panel.addEventListener('click', onClick); panel.addEventListener('keydown', onKey); panel.addEventListener('input', onRange);
  const unwire = wireFollowUps(panel, k => { const m = hits[+k]!; return aget(m, picked(m)); }, (k, block) => {
    const m = hits[+k]!, t = picked(m);
    block.closest<HTMLElement>('.cl-card')!.querySelector('.cl-res q')!.textContent = weave(m.phrase, m, t, details(m, t));
  });
  analyse();

  return {
    update: analyse,
    setLevel(l) { if (LEVELS[l]) { level = l; analyse(); } },
    setProject(p, h) { setProject(p, h); analyse(); },
    hits: () => hits,
    applyAll() {
      let text = ta.value;
      const todo = [...hits].sort((a, b) => b.start - a.start).map(h => ({ h, d: h.terms.length ? details(h, picked(h)) : '' }));
      for (const { h, d } of todo) {
        if (h.kind === 'recipe') text = weaveRecipe(text, h, allTerms, rget(h));
        else if (h.kind !== 'guide') text = apply(text, [{ hit: h, term: picked(h), details: d }]);
      }
      rewrite(text);
    },
    destroy() {
      clearTimeout(timer); ro?.disconnect(); unwire();
      ta.removeEventListener('input', onInput); ta.removeEventListener('scroll', onScroll);
      panel.removeEventListener('click', onClick); panel.removeEventListener('keydown', onKey); panel.removeEventListener('input', onRange);
      panel.innerHTML = ''; panel.classList.remove('cl-panel');
      if (wrap) { wrap.replaceWith(ta); ta.style.background = oldBg; ta.classList.remove('cl-ta'); }
    }
  };
}
