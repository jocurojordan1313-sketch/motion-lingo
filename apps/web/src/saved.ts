/* Saved words (Pro): tie a term, a spiced-up set or a recipe to a word, and it is written in whenever the word is
   used again. Kept on this device. Matching and wording live in packages/coach/src/saved.ts. */
import { applySaved, findSaved, parseWords, savedText, usesSaved, type RecipeChoice, type SavedWord } from '@motion-lingo/coach';
import { toast } from '@motion-lingo/brand';
import { access } from './access.ts';
import { byId, esc, load, recipes, save, slot, terms } from './lib.ts';
import { buyPro, lockBehind, planRow, setPlan, upsellHTML } from './plans.ts';
import './spice.css';

export type Saveable = Pick<SavedWord, 'terms'> & { recipe?: { id: string } & RecipeChoice };
interface Host { ta: HTMLTextAreaElement; /** The prompt changed. */ changed(termIds: string[]): void }
/** How long typing has to stop before a saved word is written in. */
const PAUSE = 900;

export function mountSaved(host: HTMLElement, o: Host): { ask(item: Saveable, phrase: string): void; typed(e?: Event): void; fresh(): void; stop(): void } {
  host.innerHTML = `<div class="pending" role="status" hidden><span></span><button class="btn btn--ghost btn--sm" type="button" data-do="undo">Undo</button></div>
    <details class="handoff saved"><summary>Saved words <span class="pro">Pro</span></summary><div class="saved__list"></div></details>
    <dialog class="spice spice--save" aria-labelledby="saveTitle"></dialog>`;
  const note = host.querySelector<HTMLElement>('.pending')!, listEl = host.querySelector<HTMLElement>('.saved__list')!, dlg = host.querySelector('dialog')!;
  let list = load<SavedWord[]>('savedWords', []);
  /** Already written in, or undone, for the prompt on screen: never add those twice. */
  let done = new Set(load<string[]>('savedDone', []));
  let last: { id: string; add: string }[] = [], timer = 0, before = o.ta.value;
  let item: Saveable = { terms: [] }, words = '';

  const what = (s: Saveable) => (s.recipe ? recipes.find(r => r.id === s.recipe!.id)?.goal + ' recipe' : s.terms.map(id => byId.get(id)?.name).filter(Boolean).join(' + '));
  const keep = () => { save('savedWords', list); save('savedDone', [...done]); };
  const quoted = (ws: string[]) => ws.map(w => `“${w}”`).join(', ');

  function drawList() {
    const pro = access.isPro();
    listEl.innerHTML = `<p class="small muted">Save a term, a spicy pair or a recipe to a word. Next time you use that word, it is written in for you.${pro ? '' : ' Saved words work with PRO.'}</p>
      ${list.map((s, i) => `<div class="doc${s.off || !pro ? ' is-off' : ''}"><div><b>${esc(quoted(s.words))}</b><span class="small">${esc(what(s))}</span></div><button class="chip" type="button" data-toggle="${i}" aria-pressed="${!s.off}"${pro ? '' : ' disabled'}>${s.off ? 'Off' : 'On'}</button><button class="chip__x" type="button" data-remove="${i}" aria-label="Remove ${esc(quoted(s.words))}">×</button></div>`).join('')
        || `<p class="small">Nothing saved yet. Use “Save to a word” on a suggestion.</p>`}${planRow()}`;
  }

  /** Write in any saved words the prompt uses now. */
  function run() {
    const text = o.ta.value;
    for (const id of done) { const s = list.find(x => x.id === id); if (!s || !usesSaved(text, s)) done.delete(id); }
    const focused = document.activeElement === o.ta, caret = o.ta.selectionStart;
    if (access.isPro() && caret === o.ta.selectionEnd) {
      const uses = findSaved(text, list, terms, recipes, { done, typing: focused ? caret : undefined });
      if (uses.length) {
        o.ta.value = applySaved(text, uses);
        const at = caret + uses.filter(u => u.end <= caret).reduce((n, u) => n + u.add.length, 0);
        if (focused) o.ta.setSelectionRange(at, at);
        uses.forEach(u => done.add(u.saved.id));
        last = uses.map(u => ({ id: u.saved.id, add: u.add }));
        note.querySelector('span')!.innerHTML = uses.map(u => `Your saved <b>${esc(what(u.saved))}</b> was added to “${esc(text.slice(u.start, u.end))}”.`).join(' ');
        note.hidden = false; before = o.ta.value;
        o.changed(uses.flatMap(u => u.saved.terms));
      }
    }
    keep();
  }
  function undo() {
    for (const u of last) { const at = o.ta.value.indexOf(u.add); if (at >= 0) o.ta.value = o.ta.value.slice(0, at) + o.ta.value.slice(at + u.add.length); }
    last = []; note.hidden = true; before = o.ta.value; o.changed([]);
  }

  function drawAsk(upsell = false) {
    const text = savedText({ id: '', words: [], ...item }, terms, recipes);
    dlg.innerHTML = `<header class="spice__top"><h2 id="saveTitle" tabindex="-1">Save to a word</h2><button class="spice__x" type="button" data-do="close" aria-label="Close">×</button></header>
      <form class="spice__body" id="saveForm"><div class="saved__what">${item.terms.slice(0, 4).map(id => slot(byId.get(id), 'sm')).join('')}<b>${esc(what(item))}</b></div>
        <label for="saveWords"><b>Word or words</b></label><input class="field" id="saveWords" autocomplete="off" placeholder="title, headline" value="${esc(words)}">
        <p class="small muted">Separate different words with commas. Any of them brings it along.</p>
        <p class="saved__eg">Next time: <q>${esc(parseWords(words)[0] || 'your word')}${esc(text)}</q></p>${planRow()}</form>
      <div class="spice__foot"><div class="row"><button class="btn btn--primary" type="submit" form="saveForm">Save</button></div></div>
      ${upsell ? upsellHTML('Upgrade to save looks to a word with PRO', 'Save a term, pair or recipe once, and it is written in every time you use the word.') : ''}`;
    lockBehind(dlg);
    dlg.querySelector<HTMLElement>(upsell ? '[data-do=pro]' : '#saveWords')?.focus();
  }
  function store() {
    const ws = parseWords(words);
    if (!ws.length) return toast('Type the word to save it to');
    if (!access.isPro()) return drawAsk(true);
    // A word has one meaning: saving it again replaces what it had.
    list = list.map(s => ({ ...s, words: s.words.filter(w => !ws.includes(w)) })).filter(s => s.words.length);
    const s: SavedWord = { id: Date.now().toString(36), words: ws, ...item };
    list.push(s);
    // The prompt on screen is already being handled by hand.
    if (usesSaved(o.ta.value, s)) done.add(s.id);
    keep(); drawList(); dlg.close();
    toast(`Saved. Next time you use ${quoted(ws)}, it comes along.`);
  }

  dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
  dlg.addEventListener('cancel', e => { if (dlg.querySelector('.upsell')) { e.preventDefault(); drawAsk(); } });
  dlg.addEventListener('submit', e => { e.preventDefault(); store(); });
  dlg.addEventListener('input', e => {
    words = (e.target as HTMLInputElement).value;
    dlg.querySelector('.saved__eg q')!.textContent = (parseWords(words)[0] || 'your word') + savedText({ id: '', words: [], ...item }, terms, recipes);
  });
  dlg.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (e.target === dlg || b?.dataset.do === 'close') return dlg.close();
    if (b?.dataset.plan) { setPlan(+b.dataset.plan); drawList(); return drawAsk(); }
    if (b?.dataset.do === 'later') return drawAsk();
    if (b?.dataset.do === 'pro') buyPro();
  });
  host.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || dlg.contains(b)) return;
    if (b.dataset.do === 'undo') return undo();
    if (b.dataset.plan) setPlan(+b.dataset.plan);
    if (b.dataset.toggle) { const s = list[+b.dataset.toggle]!; s.off = !s.off; keep(); }
    if (b.dataset.remove) { const [s] = list.splice(+b.dataset.remove, 1); keep(); toast(`Removed ${quoted(s!.words)}`); }
    drawList();
  });
  host.querySelector('details')!.addEventListener('toggle', drawList);
  drawList();

  return {
    ask(next, phrase) { item = next; words = phrase.toLowerCase(); drawAsk(); dlg.showModal(); dlg.querySelector<HTMLInputElement>('#saveWords')!.select(); },
    typed(e) {
      const text = o.ta.value;
      // A different prompt pasted over the old one starts fresh.
      if (!text.trim() || ((e as InputEvent)?.inputType === 'insertFromPaste' && !text.includes(before.slice(0, 20)))) done.clear();
      before = text; note.hidden = true; clearTimeout(timer);
      if (!(e as InputEvent)?.isComposing) timer = window.setTimeout(run, PAUSE);
    },
    fresh() { done.clear(); note.hidden = true; before = o.ta.value; run(); },
    stop() { clearTimeout(timer); }
  };
}
