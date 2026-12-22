/* The Chamotion Lingo chameleon, first sketch: sprinting, with wind streaks and a soft blurred background.
   All motion is CSS (ui.css, "chameleon"). Blur is drawn with soft gradients, not filters, so phones stay smooth. */

/** [top %, width px, seconds, delay s, thickness px, color token] */
const STREAKS: [number, number, number, number, number, string][] = [
  [6, 220, .7, -.1, 4, 'cream'], [14, 120, .5, -.35, 7, 'orange'], [22, 300, .62, -.5, 3, 'cream'], [31, 170, .45, -.2, 9, 'cream'],
  [39, 240, .55, -.42, 4, 'pink'], [47, 140, .4, -.05, 6, 'cream'], [55, 320, .6, -.3, 3, 'orange'], [63, 200, .42, -.15, 8, 'cream'],
  [70, 150, .5, -.44, 4, 'pink'], [77, 280, .38, -.25, 5, 'cream'],
];
const leg = (cls: string, x: number, y: number) =>
  `<path class="mascot__leg ${cls}" style="transform-origin:${x}px ${y}px" d="M${x} ${y}q-16 30 -6 60l24 8"/>`;

const BODY = 'M122 212C122 128 196 78 282 86C304 88 316 60 334 34C368 48 398 84 420 122C440 150 434 176 404 182C366 190 344 196 326 218C296 256 208 262 158 246C134 240 122 230 122 212Z';

/** The runner alone, for icons, empty states or loaders. */
export const mascot = () => `<svg class="mascot" viewBox="20 10 440 310" aria-hidden="true">
<g class="mascot__far">${leg('mascot__leg--b', 212, 220)}${leg('mascot__leg--a', 326, 208)}</g>
<g class="mascot__body">
<path class="mascot__tail" d="M142 214C92 222 52 196 56 150C60 104 124 98 132 140C138 172 96 180 94 152"/>
<path class="mascot__tongue" d="M418 172C424 206 388 204 372 220S330 226 306 246S262 250 244 266"/>
<path class="mascot__skin" d="${BODY}"/>
<clipPath id="mascot-body"><path d="${BODY}"/></clipPath>
<g clip-path="url(#mascot-body)"><path d="M110 262C190 214 280 252 350 186L440 178V300H110Z" fill="var(--color-cream)" opacity=".55"/>
<path d="M176 98C160 130 162 160 176 186M216 82C200 118 202 154 218 186M256 76C242 114 244 152 260 182" fill="none" stroke="var(--color-yellow)" stroke-width="15" stroke-linecap="round"/></g>
<path d="M434 156C412 182 376 180 352 158C380 164 408 164 434 156Z" fill="var(--color-navy)" stroke="var(--color-navy)" stroke-width="5" stroke-linejoin="round"/>
<g class="mascot__eye"><circle cx="352" cy="110" r="34" fill="var(--color-cream)" stroke="var(--color-navy)" stroke-width="5"/><g class="mascot__pupil"><circle cx="364" cy="110" r="14" fill="var(--color-navy)"/><circle cx="369" cy="105" r="4.5" fill="var(--color-cream)"/></g></g>
</g>
<g>${leg('mascot__leg--a', 186, 224)}${leg('mascot__leg--b', 300, 216)}</g>
</svg>`;

/** The whole sprint scene. Fills its positioned parent; decorative, so hidden from screen readers. */
export const sprint = () => `<div class="sprint" aria-hidden="true">
<div class="sprint__blur"></div>
<div class="sprint__wind">${STREAKS.map(([top, w, dur, delay, h, c]) => `<i style="top:${top}%;width:${w}px;height:${h}px;--c:var(--color-${c});animation-duration:${dur}s;animation-delay:${delay}s"></i>`).join('')}</div>
<div class="sprint__ground"></div>
<div class="sprint__runner"><div class="sprint__trail"></div>${mascot()}</div>
<div class="sprint__near"></div>
</div>`;

/** Runs the scene only while it is on screen and nobody is typing. Tapping makes the chameleon zoom off and return in a new color. */
export function startSprint(host: HTMLElement, trigger: HTMLElement): () => void {
  const scene = host.querySelector<HTMLElement>('.sprint')!, runner = scene.querySelector<HTMLElement>('.sprint__runner')!;
  const skins = ['teal', 'pink', 'orange'];
  let skin = 0, visible = true, typing = false;
  const sync = () => scene.classList.toggle('is-paused', !visible || typing);
  const io = new IntersectionObserver(es => { visible = es[es.length - 1]!.isIntersecting; sync(); });
  io.observe(scene);
  const onFocus = () => { typing = !!document.activeElement?.matches('textarea, input'); sync(); };
  const recolor = () => { skin = (skin + 1) % skins.length; runner.dataset.skin = skins[skin]!; };
  const onTap = () => {
    if (runner.classList.contains('is-zooming')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return recolor();
    runner.classList.add('is-zooming');
    setTimeout(recolor, 450);
    setTimeout(() => runner.classList.remove('is-zooming'), 1000);
  };
  trigger.addEventListener('click', onTap);
  document.addEventListener('focusin', onFocus);
  document.addEventListener('focusout', onFocus);
  return () => { io.disconnect(); document.removeEventListener('focusin', onFocus); document.removeEventListener('focusout', onFocus); };
}
