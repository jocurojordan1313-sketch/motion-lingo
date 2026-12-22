import tokens from '@motion-lingo/brand/tokens.json';
import { toast, turnPage } from '@motion-lingo/brand';
import { esc, slot, byId } from '../lib.ts';

type Tok = Record<string, unknown>;
const T = tokens as unknown as Record<string, Tok>;
const pair = (v: unknown) => (Array.isArray(v) ? `${v[0]} / ${v[1]}` : String(v));

export function renderStyle(main: HTMLElement): () => void {
  const colors = Object.entries(T.color!);
  const sizes = Object.keys(T.font!).filter(k => k.startsWith('size-'));
  main.innerHTML = `
  <div class="wrap">
    <div class="hero"><div class="eyebrow">Style guide</div><h1>One set of tokens for every app.</h1>
      <p>Chamotion Lingo and the other Bin Suite apps share these fonts, colors, sizes and timings. Change a value in <code>packages/brand/src/tokens.json</code>, run <code>npm run tokens</code>, and every page updates. These are placeholders until the brand is final.</p>
      <div class="row" style="margin-top:var(--space-4)"><b>Preview as</b><div class="seg" id="prod">${Object.keys(T.products!).map(p => `<button class="chip" type="button" data-p="${p}" aria-pressed="${p === 'motion-lingo'}">${esc(p.replace('-', ' '))}</button>`).join('')}</div></div>
    </div>

    <section><h2>Color</h2><p class="muted">Each color has a light and a dark value. The page follows the system theme, or the switch at the top.</p>
      <div class="swatches">${colors.map(([k, v]) => `<div class="swatch"><i style="background:var(--color-${k})"></i><div><b>${esc(k)}</b><code>--color-${esc(k)}</code><code>${esc(pair(v))}</code></div></div>`).join('')}</div></section>

    <section><h2>Type</h2><p class="muted">Display: <code>${esc(String(T.font!.display))}</code><br>Body: <code>${esc(String(T.font!.body))}</code></p>
      <div class="typescale">${sizes.reverse().map(k => `<div><code>--font-${k}</code><span style="font-size:var(--font-${k});font-family:${k.match(/2xl|3xl|xl/) ? 'var(--font-display)' : 'var(--font-body)'};font-weight:${k.match(/2xl|3xl/) ? 'var(--font-weight-bold)' : 'inherit'};line-height:1.15">Squash and stretch</span></div>`).join('')}</div></section>

    <section><h2>Space and shape</h2>
      <div class="tokrow">${Object.entries(T.space!).map(([k, v]) => `<div><div class="spacebox" style="width:var(--space-${k})"></div><code>space-${k} ${esc(String(v))}</code></div>`).join('')}</div>
      <div class="tokrow" style="margin-top:var(--space-4)">${Object.keys(T.radius!).map(k => `<div><div class="radbox" style="border-radius:var(--radius-${k})"></div><code>radius-${k}</code></div>`).join('')}
        ${Object.keys(T.shadow!).map(k => `<div><div class="radbox" style="border:0;background:var(--color-surface);box-shadow:var(--shadow-${k});border-radius:var(--radius-md)"></div><code>shadow-${k}</code></div>`).join('')}</div></section>

    <section><h2>Motion</h2><p class="muted">Durations and easing curves used by every animation. Press play to compare.</p>
      <div class="stack">${['ease-standard', 'ease-enter', 'ease-exit', 'ease-spring'].map(e => `<div class="row"><code style="width:130px">${e}</code><div class="easebox" data-ease="${e}"><i></i></div></div>`).join('')}
        <div class="row"><button class="btn btn--primary btn--sm" id="play" type="button">Play</button><span class="muted small">${['instant', 'fast', 'base', 'slow', 'page'].map(d => `${d} ${esc(String(T.motion!['duration-' + d]))}`).join(' · ')}</span></div></div></section>

    <section><h2>Buttons</h2><p class="muted">Hover lifts, press squashes, a ripple spreads from where you tap, and it springs back on release.</p>
      <div class="row"><button class="btn btn--primary" type="button">Primary</button><button class="btn btn--brand" type="button">Brand</button><button class="btn" type="button">Outline</button><button class="btn btn--ghost" type="button">Ghost</button><button class="btn btn--sm" type="button">Small</button><button class="btn" type="button" disabled>Disabled</button></div>
      <div class="row" style="margin-top:var(--space-3)"><button class="chip" type="button" aria-pressed="true">Chip on</button><button class="chip" type="button" aria-pressed="false">Chip off</button><span class="chip">Removable<button class="chip__x" type="button" aria-label="Remove">×</button></span><span class="chip chip--avoid">Avoid: glitch</span></div></section>

    <section><h2>Prompt highlights</h2>
      <p style="font-size:var(--font-size-lg)">The ball <mark class="hl" style="color:inherit">squishes when it lands</mark>, I want them to <mark class="hl hl--goal" style="color:inherit">look powerful</mark>, the <mark class="hl hl--recipe" style="color:inherit">hit should feel hard</mark>, make it <mark class="hl hl--guide" style="color:inherit">bold</mark>, and <mark class="hl hl--pair" style="color:inherit">swings a sword fast</mark>.</p></section>

    <section><h2>Video and sound slots</h2>
      <p class="muted swap-note">Every example is a labeled square for now. When a video is ready, add one line to <code>apps/web/public/media.json</code> and every page swaps the square for the looping video. No page changes needed.</p>
      <div class="compgrid" style="margin-top:var(--space-4)">
        <div class="stack">${slot(byId.get('hitstop') || byId.values().next().value)}<span class="small muted">Full size: term pages and library cards</span></div>
        <div class="stack"><div style="width:112px">${slot(byId.get('squash') || byId.values().next().value, 'sm')}</div><span class="small muted">Small: suggestions, recipes, picks</span></div>
        <div class="stack">${slot(byId.get('whoosh') || byId.values().next().value)}<span class="small muted">Sound terms: a waveform square that becomes tap-to-play</span></div>
        <div class="stack"><pre class="snip">{
  "hitstop": {
    "src": "media/hitstop.mp4",
    "poster": "media/hitstop.jpg"
  }
}</pre><span class="small muted">media.json entry</span></div>
      </div></section>

    <section><h2>Cards and panels</h2>
      <div class="compgrid"><div class="card card--hover"><div class="cat">Card</div><h3>Hover to lift</h3><p class="small muted">Cards rise in with a short stagger when a list appears.</p></div>
        <div class="panel"><div class="cat">Panel</div><h3>Grouped tools</h3><p class="small muted">Used for the coach side bar and project context.</p></div>
        <div class="card"><div class="skeleton" style="height:14px;width:60%"></div><div class="skeleton" style="height:14px"></div><div class="skeleton" style="height:14px;width:80%"></div><span class="tiny muted">Loading shimmer</span></div></div></section>

    <section><h2>Page turns</h2><p class="muted">Going deeper flips the page forward, going back flips it back. Tabs slide.</p>
      <div class="flipdemo" id="flip"><div class="panel"><div><h3 id="flipT">Page 1</h3><p class="small muted">Press a button to turn the page.</p></div></div></div>
      <div class="row" style="margin-top:var(--space-3)"><button class="btn btn--sm" type="button" data-turn="flip-back">← Flip back</button><button class="btn btn--sm" type="button" data-turn="slide">Slide</button><button class="btn btn--sm btn--primary" type="button" data-turn="flip">Flip forward →</button><button class="btn btn--sm btn--ghost" type="button" id="toastBtn">Show a toast</button></div></section>
  </div>`;

  const $ = (s: string) => main.querySelector<HTMLElement>(s)!;
  main.querySelectorAll<HTMLElement>('.easebox').forEach(b => { (b.firstElementChild as HTMLElement).style.transitionTimingFunction = `var(--motion-${b.dataset.ease})`; });
  $('#play').addEventListener('click', () => main.querySelectorAll('.easebox').forEach(b => b.classList.toggle('is-go')));
  $('#prod').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return;
    document.body.dataset.product = b.dataset.p!;
    $('#prod').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  });
  let page = 1;
  main.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-turn]'); if (!b) return;
    const kind = b.dataset.turn as 'flip' | 'flip-back' | 'slide';
    turnPage(() => { page += kind === 'flip-back' ? -1 : 1; $('#flipT').textContent = `Page ${page}`; }, kind);
  });
  $('#toastBtn').addEventListener('click', () => toast('Snippet copied'));
  return () => { document.body.dataset.product = 'motion-lingo'; };
}
