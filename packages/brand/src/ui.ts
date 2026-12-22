// Small behaviors for ui.css: press ripples, sliding tab bar, page transitions, toasts.

/** Press ripple on every .btn under root. */
export function ripples(root: Document | HTMLElement = document): void {
  root.addEventListener('pointerdown', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', `${(e as PointerEvent).clientX - r.left}px`);
    b.style.setProperty('--y', `${(e as PointerEvent).clientY - r.top}px`);
    b.classList.remove('is-rippling');
    void b.offsetWidth;
    b.classList.add('is-rippling');
  });
}

/** Move a .tabs__bar under the [aria-current=page] tab. */
export function syncTabs(tabs: HTMLElement): void {
  const bar = tabs.querySelector<HTMLElement>('.tabs__bar');
  const cur = tabs.querySelector<HTMLElement>('[aria-current=page]');
  if (!bar || !cur) return;
  bar.style.setProperty('--bar-x', `${cur.offsetLeft}px`);
  bar.style.setProperty('--bar-w', `${cur.offsetWidth}px`);
}

export type Transition = 'flip' | 'flip-back' | 'slide' | 'none';

/** Swap page content with a page-flip (or slide). Uses View Transitions where the browser has them. */
export async function turnPage(update: () => void | Promise<void>, kind: Transition = 'flip'): Promise<void> {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void | Promise<void>) => { finished: Promise<void> } };
  if (kind === 'none' || reduce) return void (await update());
  root.dataset.transition = kind;
  if (doc.startViewTransition) {
    await doc.startViewTransition(update).finished.catch(() => {});
  } else {
    await update();
    const page = document.querySelector<HTMLElement>('.page');
    page?.classList.remove('is-entering'); void page?.offsetWidth; page?.classList.add('is-entering');
  }
  delete root.dataset.transition;
}

let toastEl: HTMLElement | null = null;
let toastTimer = 0;
/** Short message at the bottom of the screen. */
export function toast(msg: string, ms = 1800): void {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    document.body.append(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add('is-shown');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove('is-shown'), ms);
}

/** Light/dark/auto theme switch, saved between visits. */
export function setTheme(mode: 'light' | 'dark' | 'auto'): void {
  if (mode === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = mode;
  try { localStorage.setItem('ml-theme', mode); } catch {}
}
export function restoreTheme(): 'light' | 'dark' | 'auto' {
  let m: string | null = null;
  try { m = localStorage.getItem('ml-theme'); } catch {}
  const mode = m === 'light' || m === 'dark' ? m : 'auto';
  setTheme(mode);
  return mode;
}
