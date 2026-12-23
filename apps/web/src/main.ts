import '@motion-lingo/brand/tokens.css';
import '@motion-lingo/brand/ui.css';
import '@motion-lingo/coach-ui/followups.css';
import './app.css';
import { loadMedia, mountSlots, restoreTheme, ripples, setTheme, syncTabs, turnPage, type Transition } from '@motion-lingo/brand';
import { byId, media } from './lib.ts';
import { renderCoach } from './pages/coach.ts';
import { renderLibrary } from './pages/library.ts';
import { renderTerm } from './pages/term.ts';
import { renderRecipes } from './pages/recipes.ts';
import { renderStyle } from './pages/style.ts';

const main = document.getElementById('main')!;
const tabs = document.querySelector<HTMLElement>('.tabs')!;
const ORDER = ['', 'library', 'recipes', 'style'];
let cleanup: () => void = () => {};
let prev = { section: '', depth: 0, index: 0 };

function parse() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathAndQuery, anchor = ''] = raw.split('#');
  const [path = '', query = ''] = pathAndQuery!.split('?');
  const parts = path.split('/').filter(Boolean);
  return { section: parts[0] || '', id: parts[1] || '', params: new URLSearchParams(query), anchor };
}

function render() {
  const r = parse();
  cleanup();
  window.scrollTo({ top: 0 });
  if (r.section === 'term') cleanup = renderTerm(main, r.id);
  else if (r.section === 'library') cleanup = renderLibrary(main, r.params);
  else if (r.section === 'recipes') cleanup = renderRecipes(main, r.anchor);
  else if (r.section === 'style') cleanup = renderStyle(main);
  else cleanup = renderCoach(main);
  const tab = r.section === 'term' ? 'library' : r.section;
  tabs.querySelectorAll('a').forEach(a => (a.getAttribute('href') === '#/' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  syncTabs(tabs);
  document.title = (r.section === 'term' ? byId.get(r.id)?.name + ' · ' : '') + 'Chamotion Lingo';
}

function transitionFor(): Transition {
  const r = parse();
  const depth = r.section === 'term' ? 1 : 0;
  const index = ORDER.indexOf(r.section === 'term' ? 'library' : r.section);
  let kind: Transition = 'slide';
  if (depth > prev.depth) kind = 'flip';
  else if (depth < prev.depth) kind = 'flip-back';
  else if (depth === 1) kind = 'flip';
  else if (index < prev.index) kind = 'slide';
  prev = { section: r.section, depth, index };
  return kind;
}

addEventListener('hashchange', () => { turnPage(render, transitionFor()).then(() => main.focus({ preventScroll: true })); });
addEventListener('resize', () => syncTabs(tabs));

const themeBtn = document.getElementById('theme')!;
const modes = ['auto', 'light', 'dark'] as const;
let mode = restoreTheme();
const label = () => { themeBtn.textContent = mode[0]!.toUpperCase() + mode.slice(1); };
label();
themeBtn.addEventListener('click', () => { mode = modes[(modes.indexOf(mode) + 1) % 3]!; setTheme(mode); label(); });

ripples();
transitionFor();
media.value = await loadMedia('media.json');
render();
mountSlots(main, media.value);
document.fonts?.ready.then(() => syncTabs(tabs));
