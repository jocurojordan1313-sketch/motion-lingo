/* "Spice it up": the red chameleon under the prompt box, its pop-up of effect pairs, and the "whole meal" card
   for anyone who picks more than the limit. Matching and rewriting live in packages/coach/src/spice.ts. */
import { applySpice, findSpice, isMeal, splitPicks, type ProjectContext, type SpiceHit, type SpicePick } from '@motion-lingo/coach';
import { spiceLimit, spiceShown, spices, type SpicePair } from '@motion-lingo/catalog';
import { fuming, toast } from '@motion-lingo/brand';
import { access } from './access.ts';
import { byId, esc, slot, terms, triggers } from './lib.ts';
import './spice.css';

interface Host { text(): string; project(): ProjectContext | null; apply(text: string): void }

const PLANS: [label: string, on: () => boolean, set: () => void][] = [
  ['Free, 1 recipe left', () => !access.isPro() && access.canBuildRecipe(), () => access.pretend('free', 1)],
  ['Free, none left', () => !access.canBuildRecipe(), () => access.pretend('free', 0)],
  ['Pro', () => access.isPro(), () => access.pretend('pro')]
];
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export function mountSpice(host: HTMLElement, o: Host): { refresh(): void } {
  host.innerHTML = `<button class="spicebtn" type="button">${`<span class="spicebtn__pic">${fuming()}</span>`}<span class="spicebtn__txt"><b>Spice it up</b><span class="small"></span></span></button>
    <dialog class="spice" aria-labelledby="spiceTitle"></dialog>`;
  const btn = host.querySelector<HTMLButtonElement>('.spicebtn')!, note = btn.querySelector('.small')!, dlg = host.querySelector('dialog')!;
  let hits: SpiceHit[] = [], picks: SpicePick[] = [], offset = 0;
  /** 'pick': the ideas. 'meal': the "whole meal" card. */
  let view: 'pick' | 'meal' = 'pick';
  /** They chose to turn this one into a recipe. */
  let cooking = false, upsell = false;

  const isPicked = (p: SpicePair, term: string) => picks.some(x => x.pair.id === p.id && x.term === term);
  const shown = () => (hits.length <= spiceShown ? hits : Array.from({ length: spiceShown }, (_, i) => hits[(offset + i) % hits.length]!));
  const limitText = spiceLimit.unit === 'effect' ? `${spiceLimit.count} effects` : `${spiceLimit.count} pairs`;
  const used = () => (spiceLimit.unit === 'effect' ? picks.length : new Set(picks.map(p => p.pair.id)).size);

  function refresh() {
    hits = findSpice(o.text(), spices, terms, { triggers, project: o.project() });
    picks = picks.filter(p => hits.some(h => h.pair.id === p.pair.id));
    btn.disabled = !hits.length;
    note.textContent = hits.length ? 'Effects that would lift the whole animation' : 'Describe something that moves, lands or appears first';
  }

  const bar = (title: string) => `<header class="spice__top"><div class="spice__pic">${fuming()}</div><h2 id="spiceTitle" tabindex="-1">${title}</h2><button class="spice__x" type="button" data-do="close" aria-label="Close">×</button></header>`;
  const planRow = () => `<div class="spice__plan small"><span>Preview only. Try it as:</span>${PLANS.map(([l, on], i) => `<button class="chip" type="button" data-plan="${i}" aria-pressed="${on()}">${l}</button>`).join('')}</div>`;

  function pairHTML(h: SpiceHit) {
    return `<section class="spair" data-pair="${h.pair.id}"><div class="small">When you say <q>${esc(h.phrase)}</q></div>
      <h3>${esc(h.pair.name)}</h3><p>${esc(h.pair.why)}</p>
      <div class="spair__fx">${h.pair.effects.map(e => { const t = byId.get(e.term)!; return `<div class="fx">${slot(t, 'sm')}<button class="fx__btn" type="button" data-fx="${e.term}" aria-pressed="${isPicked(h.pair, e.term)}">${esc(t.name)}</button></div>`; }).join('')}</div></section>`;
  }
  function footHTML() {
    if (!picks.length) return `<p class="spice__hint">Tap the effects you like, up to ${limitText}.</p>`;
    const r = applySpice(o.text(), hits, picks);
    let html = '', at = 0;
    for (const [a, b] of r.added) { html += esc(r.text.slice(at, a)) + `<mark>${esc(r.text.slice(a, b))}</mark>`; at = b; }
    html += esc(r.text.slice(at));
    return `<div class="spice__count"><b>${cooking ? `Your recipe: ${plural(picks.length, 'effect')}` : `${used()} of ${limitText}`}</b></div>
      <div class="spice__out" tabindex="0" role="region" aria-label="Your prompt with the effects written in">${html}</div>
      <button class="btn btn--primary" type="button" data-do="add">Add to my prompt</button>`;
  }
  function drawFoot() {
    dlg.querySelector('.spice__foot')!.innerHTML = footHTML();
    dlg.querySelector('.spice__out mark')?.scrollIntoView({ block: 'nearest' });
  }
  function drawPick() {
    dlg.innerHTML = `${bar('Spice it up')}<div class="spice__body"><div class="spairs">${shown().map(pairHTML).join('')}</div>
      ${hits.length > spiceShown ? '<button class="btn btn--ghost btn--sm" type="button" data-do="more">Show me other ideas</button>' : ''}${planRow()}</div>
      <div class="spice__foot" aria-live="polite"></div>`;
    drawFoot();
  }
  function drawMeal() {
    const ok = access.canBuildRecipe(), { extra } = splitPicks(picks), over = extra.length > 0;
    dlg.innerHTML = `${bar('Oh so you want a whole meal??')}<div class="spice__body">
      <p>${!over ? 'Back to a snack. These are ready to go.' : `That's more than ${limitText}, so it counts as a recipe. ${ok ? (access.isPro() ? 'You have PRO, so cook away.' : 'Adding it uses your free recipe.') : `The greyed-out ${extra.length > 1 ? 'ones need' : 'one needs'} another recipe.`}`}</p>
      <ul class="meal">${picks.map((p, i) => { const t = byId.get(p.term)!, h = hits.find(x => x.pair.id === p.pair.id)!, off = !ok && extra.includes(p);
        return `<li class="meal__it${off ? ' is-off' : ''}">${slot(t, 'sm')}<div><b>${esc(t.name)}</b><span class="small">on <q>${esc(h.phrase)}</q></span></div><button class="ritem__x" type="button" data-drop="${i}" aria-label="Remove ${esc(t.name)}">×</button></li>`; }).join('')}</ul>${planRow()}</div>
      <div class="spice__foot"><div class="row">${!over ? '<button class="btn btn--primary" type="button" data-do="add">Add to my prompt</button><button class="btn btn--ghost" type="button" data-do="back">Back to the ideas</button>'
        : ok ? '<button class="btn btn--primary" type="button" data-do="cook">Yes, build the recipe</button><button class="btn btn--ghost" type="button" data-do="trim">Remove the extras</button>'
        : '<button class="btn btn--primary" type="button" data-do="upsell">See PRO</button><button class="btn btn--ghost" type="button" data-do="trim">Remove the extras</button>'}</div></div>
      ${over && !ok && upsell ? `<div class="upsell"><div class="upsell__box" role="alertdialog" aria-labelledby="upT" aria-describedby="upD"><h3 id="upT">Upgrade to get another recipe with PRO</h3><p id="upD">You've used your free recipe. Upgrade, or remove the extra ${extra.length > 1 ? 'effects' : 'effect'} and add the first ${limitText}.</p>
        <button class="btn btn--brand" type="button" data-do="pro">Get PRO</button><button class="btn" type="button" data-do="trim">Remove the extras</button><button class="btn btn--ghost" type="button" data-do="later">Not now</button></div></div>` : ''}`;
    // Only the top window can be used while it is open.
    if (dlg.querySelector('.upsell')) for (const el of dlg.children) if (!el.classList.contains('upsell')) (el as HTMLElement).inert = true;
  }
  function draw(focus?: string) {
    if (view === 'meal') drawMeal(); else drawPick();
    dlg.querySelector<HTMLElement>(focus || '#spiceTitle')?.focus({ preventScroll: true });
  }
  const openMeal = () => { view = 'meal'; upsell = !access.canBuildRecipe(); draw(upsell ? '[data-do=pro]' : undefined); };

  function add() {
    const meal = isMeal(picks);
    if (meal && !(cooking && access.canBuildRecipe())) return openMeal();
    if (meal) access.useRecipe();
    const n = picks.length, out = applySpice(o.text(), hits, picks).text;
    picks = []; cooking = false; offset = 0;
    dlg.close(); o.apply(out);
    toast(meal ? 'Recipe written into your prompt' : `${cap(plural(n, 'effect'))} written into your prompt`);
  }

  btn.addEventListener('click', () => { refresh(); if (!hits.length) return; view = 'pick'; cooking = false; if (isMeal(picks)) picks = splitPicks(picks).free; draw(); dlg.showModal(); dlg.querySelector<HTMLElement>('#spiceTitle')?.focus(); });
  dlg.addEventListener('cancel', e => { if (view === 'meal' && dlg.querySelector('.upsell')) { e.preventDefault(); upsell = false; draw('[data-do=upsell]'); } });
  dlg.addEventListener('click', e => {
    if (e.target === dlg) return dlg.close(); // the backdrop
    const fxTile = (e.target as HTMLElement).closest<HTMLElement>('.fx');
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button') || fxTile?.querySelector<HTMLButtonElement>('.fx__btn');
    if (!b) return;
    const d = b.dataset;
    if (d.fx) {
      const pair = hits.find(h => h.pair.id === b.closest<HTMLElement>('.spair')!.dataset.pair)!.pair;
      if (isPicked(pair, d.fx)) picks = picks.filter(p => !(p.pair.id === pair.id && p.term === d.fx));
      else picks = [...picks, { pair, term: d.fx }];
      if (!isMeal(picks)) cooking = false;
      else if (!cooking) return openMeal();
      b.setAttribute('aria-pressed', String(isPicked(pair, d.fx)));
      return drawFoot();
    }
    if (d.plan) { PLANS[+d.plan]![2](); if (view === 'pick' && cooking && !access.canBuildRecipe()) { cooking = false; return openMeal(); } upsell = view === 'meal' && !access.canBuildRecipe(); return draw(upsell ? '[data-do=pro]' : `[data-plan="${d.plan}"]`); }
    if (d.drop) { picks = picks.filter((_, i) => i !== +d.drop!); if (!picks.length) view = 'pick'; return draw(); }
    switch (d.do) {
      case 'close': return dlg.close();
      case 'more': offset = (offset + spiceShown) % hits.length; return draw('[data-do=more]');
      case 'add': return add();
      case 'cook': cooking = true; view = 'pick'; return draw();
      case 'trim': picks = splitPicks(picks).free; view = 'pick'; return draw();
      case 'back': view = 'pick'; return draw();
      case 'later': upsell = false; return draw('[data-do=upsell]');
      case 'upsell': upsell = true; return draw('[data-do=pro]');
      case 'pro': return toast("PRO isn't on sale yet");
    }
  });
  return { refresh };
}
