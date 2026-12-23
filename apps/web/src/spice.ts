/* "Spice it up": the window behind the button on each suggestion. The chosen term and its phrase on top, a shop of
   effects to add below, best matches first, and the "whole meal" card for anyone who adds more than the limit.
   What to offer and how it is worded live in packages/coach/src/spice.ts. */
import { isMeal, spiced, spiceShop, type ProjectContext, type Shop, type SpiceTarget } from '@motion-lingo/coach';
import { spiceLimit, spices, type Term } from '@motion-lingo/catalog';
import { fuming } from '@motion-lingo/brand';
import { access } from './access.ts';
import { byId, esc, guides, recipes, slot, terms, triggers } from './lib.ts';
import { buyPro, lockBehind, planRow, setPlan, upsellHTML } from './plans.ts';
import './spice.css';

export interface SpiceOrder extends SpiceTarget {
  phrase: string;
  /** How the chosen term reads in the prompt, follow-up details included. */
  lead: string;
}
interface Host {
  text(): string;
  project(): ProjectContext | null;
  /** Put this wording right after the phrase. */
  add(order: SpiceOrder, wording: string, termIds: string[], recipe: boolean): void;
  /** Save these terms to a word (Pro). */
  save(termIds: string[], phrase: string): void;
}
/** "3 pairs (6 extras)" */
const limitText = `${spiceLimit / 2} pairs (${spiceLimit} extras)`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export function mountSpice(host: HTMLElement, o: Host): { open(order: SpiceOrder): void } {
  host.innerHTML = '<dialog class="spice" aria-labelledby="spiceTitle"></dialog>';
  const dlg = host.querySelector('dialog')!;
  let order: SpiceOrder, shop: Shop = { pairs: [], items: [] }, picks: string[] = [];
  const wording = new Map<string, string>();
  /** 'shop': the shelves. 'meal': the "whole meal" card. */
  let view: 'shop' | 'meal' = 'shop';
  /** They chose to turn this one into a recipe. */
  let cooking = false, upsell = false;

  const result = () => spiced(order.lead, picks.map(id => wording.get(id)!));
  const bar = (title: string) => `<header class="spice__top"><div class="spice__pic">${fuming()}</div><h2 id="spiceTitle" tabindex="-1">${title}</h2><button class="spice__x" type="button" data-do="close" aria-label="Close">×</button></header>`;

  function tile(t: Term) {
    const on = picks.includes(t.id);
    return `<div class="buy">${slot(t, 'sm')}<button class="buy__btn" type="button" data-buy="${t.id}" aria-pressed="${on}"><span>${esc(t.name)}</span><i aria-hidden="true"></i></button></div>`;
  }
  const shelf = (title: string, body: string) => (body ? `<section class="shelf"><h3>${title}</h3>${body}</section>` : '');
  const tiles = (ts: Term[]) => (ts.length ? `<div class="buys">${ts.map(tile).join('')}</div>` : '');
  function shelves() {
    const near = shop.items.filter(i => i.tier === 1).map(i => i.term), far = shop.items.filter(i => i.tier === 2).map(i => i.term);
    const top = shop.pairs.length ? [] : near.splice(0, 4);
    const sets = shop.pairs.map(({ pair }) => `<div class="set"><div class="set__txt"><b>${esc(pair.name)}</b><span>${esc(pair.why)}</span></div>${tiles(pair.effects.map(e => byId.get(e.term)!))}
      <button class="btn btn--ghost btn--sm" type="button" data-savepair="${pair.id}">Save this pair to a word <span class="pro">Pro</span></button></div>`).join('');
    return shelf('Best matches', (sets && `<div class="sets">${sets}</div>`) + tiles(top)) + shelf(`Goes well with ${esc(order.term.name.toLowerCase())}`, tiles(near)) + shelf('Further out', tiles(far))
      || '<p>Nothing to add here. Your prompt already covers it.</p>';
  }
  const target = () => `<div class="spice__for">${slot(order.term, 'sm')}<div><span class="small">You're spicing up</span><b>${esc(order.term.name)}</b><span>on <q>${esc(order.phrase)}</q></span></div></div>`;
  function footHTML() {
    const n = picks.length;
    return `${n ? `<div class="spice__count"><b>${cooking ? `Your recipe: ${plural(n, 'extra')}` : `${n} of ${spiceLimit} extras`}</b></div>` : `<p class="spice__hint">Tap + to add up to ${limitText}.</p>`}
      <div class="spice__out">Your prompt would say: <q>${esc(order.phrase)}<mark>${esc(result())}</mark></q></div>
      <div class="row"><button class="btn btn--primary" type="button" data-do="add">Add to my prompt</button><button class="btn btn--ghost" type="button" data-do="save">Save to a word <span class="pro">Pro</span></button></div>`;
  }
  const drawFoot = () => { dlg.querySelector('.spice__foot')!.innerHTML = footHTML(); };
  function drawShop() {
    dlg.innerHTML = `${bar('Spice it up')}${target()}<div class="spice__body">${shelves()}${planRow()}</div><div class="spice__foot" aria-live="polite"></div>`;
    drawFoot();
  }
  function drawMeal() {
    const ok = access.canBuildRecipe(), over = isMeal(picks), extra = picks.length - spiceLimit;
    dlg.innerHTML = `${bar('Oh so you want a whole meal??')}<div class="spice__body">
      <p>${!over ? 'Back to a snack. These are ready to go.' : `That's more than ${limitText}, so it counts as a recipe. ${ok ? (access.isPro() ? 'You have PRO, so cook away.' : 'Adding it uses your free recipe.') : `The greyed-out ${extra > 1 ? 'ones need' : 'one needs'} another recipe.`}`}</p>
      <ul class="meal">${picks.map((id, i) => { const t = byId.get(id)!;
        return `<li class="meal__it${!ok && i >= spiceLimit ? ' is-off' : ''}">${slot(t, 'sm')}<b>${esc(t.name)}</b><button class="ritem__x" type="button" data-drop="${i}" aria-label="Remove ${esc(t.name)}">×</button></li>`; }).join('')}</ul>${planRow()}</div>
      <div class="spice__foot"><div class="row">${!over ? '<button class="btn btn--primary" type="button" data-do="add">Add to my prompt</button><button class="btn btn--ghost" type="button" data-do="back">Back to the shop</button>'
        : `<button class="btn btn--primary" type="button" ${ok ? 'data-do="cook">Yes, build the recipe' : 'data-do="upsell">See PRO'}</button><button class="btn btn--ghost" type="button" data-do="trim">Keep the first ${spiceLimit}</button>`}</div></div>
      ${over && !ok && upsell ? upsellHTML('Upgrade to get another recipe with PRO', `You've used your free recipe. Upgrade, or go back to the first ${spiceLimit} you picked.`, `<button class="btn" type="button" data-do="trim">Keep the first ${spiceLimit}</button>`) : ''}`;
    lockBehind(dlg);
  }
  function draw(focus?: string) {
    const at = view === 'shop' ? dlg.querySelector('.shelf')?.parentElement?.scrollTop : 0;
    if (view === 'meal') drawMeal(); else drawShop();
    if (at) dlg.querySelector('.spice__body')!.scrollTop = at;
    dlg.querySelector<HTMLElement>(focus || '#spiceTitle')?.focus({ preventScroll: true });
  }
  const openMeal = () => { view = 'meal'; upsell = !access.canBuildRecipe(); draw(upsell ? '[data-do=pro]' : undefined); };

  function add() {
    const meal = isMeal(picks);
    if (meal && !(cooking && access.canBuildRecipe())) return openMeal();
    if (meal) access.useRecipe();
    dlg.close();
    o.add(order, result(), [order.term.id, ...picks], meal);
  }

  dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
  dlg.addEventListener('cancel', e => { if (dlg.querySelector('.upsell')) { e.preventDefault(); upsell = false; draw('[data-do=upsell]'); } });
  dlg.addEventListener('click', e => {
    if (e.target === dlg) return dlg.close(); // the backdrop
    const el = e.target as HTMLElement;
    const b = el.closest<HTMLButtonElement>('button') || el.closest('.buy')?.querySelector<HTMLButtonElement>('.buy__btn');
    if (!b) return;
    const d = b.dataset;
    if (d.buy) {
      picks = picks.includes(d.buy) ? picks.filter(x => x !== d.buy) : [...picks, d.buy];
      if (!isMeal(picks)) cooking = false;
      else if (!cooking) return openMeal();
      b.setAttribute('aria-pressed', String(picks.includes(d.buy)));
      return drawFoot();
    }
    if (d.savepair) return o.save(shop.pairs.find(h => h.pair.id === d.savepair)!.pair.effects.map(x => x.term), order.phrase);
    if (d.plan) { setPlan(+d.plan); if (view === 'shop' && cooking && !access.canBuildRecipe()) { cooking = false; return openMeal(); } upsell = view === 'meal' && !access.canBuildRecipe(); return draw(upsell ? '[data-do=pro]' : `[data-plan="${d.plan}"]`); }
    if (d.drop) { picks = picks.filter((_, i) => i !== +d.drop!); if (!picks.length) view = 'shop'; return draw(); }
    switch (d.do) {
      case 'close': return dlg.close();
      case 'add': return add();
      case 'save': return o.save([order.term.id, ...picks], order.phrase);
      case 'cook': cooking = true; view = 'shop'; return draw();
      case 'trim': picks = picks.slice(0, spiceLimit); view = 'shop'; return draw();
      case 'back': view = 'shop'; return draw();
      case 'later': upsell = false; return draw('[data-do=upsell]');
      case 'upsell': upsell = true; return draw('[data-do=pro]');
      case 'pro': return buyPro();
    }
  });
  return {
    open(next) {
      order = next; picks = []; view = 'shop'; cooking = upsell = false; wording.clear();
      shop = spiceShop(o.text(), order, spices, terms, { triggers, recipes, guides, project: o.project() });
      for (const i of shop.items) wording.set(i.term.id, i.with);
      for (const h of shop.pairs) for (const e of h.pair.effects) wording.set(e.term, e.with);
      draw(); dlg.showModal();
      dlg.querySelector<HTMLElement>('#spiceTitle')?.focus();
    }
  };
}
