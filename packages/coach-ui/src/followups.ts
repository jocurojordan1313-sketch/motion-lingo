/* The follow-up questions block ("What shape to what shape?"), shared by the web app and the embeddable coach.
   It updates itself in place while the writer answers, so nothing redraws under their cursor. */
import type { Answer, Answers, Ask } from '@motion-lingo/coach';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** Colour codes become swatches; the code itself is only shown when the colour has no name. */
const dots = (s: string) => (s.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) || []).map(h => `<i class="fu__dot" style="background:${h}"></i>`).join('');
const plain = (s: string) => s.replace(/([a-z]) #[0-9a-f]{3,6}\b/gi, '$1');
const current = (k: Ask, answers: Answers): Answer | undefined => answers[k.q.id] ?? k.filled;

/** `key` names the block, so events can say which term they belong to. `chip` is the host's chip class. */
export function followUpsHTML(asks: Ask[], answers: Answers, key: string, chip: string): string {
  if (!asks.length) return '';
  const field = (k: Ask, value: string, hint: string | undefined, label: string, half?: 0 | 1) =>
    `<input type="text" class="fu__in" maxlength="120" autocomplete="off" data-fu-in${half == null ? '' : `="${half}"`} value="${esc(value)}" placeholder="${esc(hint === 'your own' ? 'or type your own' : half == null && k.options.length ? 'or type: ' + hint : hint)}" aria-label="${esc(label)}">`;
  return `<div class="fu" data-fu="${esc(key)}"><div class="fu__head">Add a detail <span>optional</span></div>${asks.map(k => {
    const a = current(k, answers), one = typeof a === 'string' ? a : '', listed = k.options.some(o => o.value === one);
    const chips = k.options.map(o => `<button type="button" class="${chip}" data-fu-opt="${esc(o.value)}" aria-pressed="${o.value === one}">${dots(o.value)}<span>${esc(plain(o.label))}</span>${o.project ? '<small>your project</small>' : ''}</button>`).join('');
    const pair = k.q.say.includes('{a}');
    const inputs = pair ? `<span class="fu__pair">${field(k, Array.isArray(a) ? a[0] : '', k.q.placeholder, k.q.ask + ' From', 0)}<span aria-hidden="true">→</span>${field(k, Array.isArray(a) ? a[1] : '', k.q.placeholder2, k.q.ask + ' To', 1)}</span>`
      : k.q.placeholder ? field(k, listed ? '' : one, k.q.placeholder, k.q.ask) : '';
    return `<div class="fu__q" role="group" aria-label="${esc(k.q.ask)}" data-fu-q="${esc(k.q.id)}"><div class="fu__ask">${esc(k.q.ask)}</div><div class="fu__opts">${chips}${inputs}</div></div>`;
  }).join('')}</div>`;
}

/** Listen for answers inside `root`. `answers(key)` returns the object to store them in; `changed(key, block)` runs after each one.
    Returns a function that stops listening. */
export function wireFollowUps(root: HTMLElement, answers: (key: string) => Answers, changed: (key: string, block: HTMLElement) => void): () => void {
  const at = (el: Element) => {
    const q = el.closest<HTMLElement>('[data-fu-q]'), block = el.closest<HTMLElement>('[data-fu]');
    return q && block ? { q, block, id: q.dataset.fuQ!, key: block.dataset.fu! } : null;
  };
  const press = (q: HTMLElement, value: string) => q.querySelectorAll<HTMLElement>('[data-fu-opt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fuOpt === value)));
  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fu-opt]'), w = b && at(b);
    if (!b || !w) return;
    // Tapping the chosen answer again takes it back out.
    const value = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.fuOpt!;
    answers(w.key)[w.id] = value;
    press(w.q, value || '\0');
    const input = w.q.querySelector<HTMLInputElement>('.fu__in'); if (input) input.value = '';
    changed(w.key, w.block);
  };
  const onInput = (e: Event) => {
    const el = e.target as HTMLInputElement, w = el.matches?.('[data-fu-in]') ? at(el) : null;
    if (!w) return;
    const both = [...w.q.querySelectorAll<HTMLInputElement>('.fu__in')].map(i => i.value);
    answers(w.key)[w.id] = both.length === 2 ? [both[0]!, both[1]!] : el.value;
    if (both.length === 1) press(w.q, '\0');
    changed(w.key, w.block);
  };
  root.addEventListener('click', onClick); root.addEventListener('input', onInput);
  return () => { root.removeEventListener('click', onClick); root.removeEventListener('input', onInput); };
}
