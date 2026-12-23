/* PRO windows and the preview's plan switch, shared by "Spice it up" and saved words. */
import { toast } from '@motion-lingo/brand';
import { access } from './access.ts';

const PLANS: [label: string, on: () => boolean, set: () => void][] = [
  ['Free, 1 recipe left', () => !access.isPro() && access.canBuildRecipe(), () => access.pretend('free', 1)],
  ['Free, none left', () => !access.canBuildRecipe(), () => access.pretend('free', 0)],
  ['Pro', () => access.isPro(), () => access.pretend('pro')]
];
/** Preview only: act as someone on another plan. Remove before launch. */
export const planRow = () => `<div class="spice__plan small"><span>Preview only. Try it as:</span>${PLANS.map(([l, on], i) => `<button class="chip" type="button" data-plan="${i}" aria-pressed="${on()}">${l}</button>`).join('')}</div>`;
export const setPlan = (i: number) => PLANS[i]![2]();

/** The upgrade window. Buttons: data-do="pro", then whatever `extra` adds, then data-do="later". */
export const upsellHTML = (title: string, text: string, extra = '') => `<div class="upsell"><div class="upsell__box" role="alertdialog" aria-labelledby="upT" aria-describedby="upD"><h3 id="upT">${title}</h3><p id="upD">${text}</p>
  <button class="btn btn--brand" type="button" data-do="pro">Get PRO</button>${extra}<button class="btn btn--ghost" type="button" data-do="later">Not now</button></div></div>`;
/** Only the upgrade window can be used while it is open. */
export function lockBehind(dlg: HTMLElement): void {
  if (dlg.querySelector('.upsell')) for (const el of dlg.children) if (!el.classList.contains('upsell')) (el as HTMLElement).inert = true;
}
export const buyPro = () => toast("PRO isn't on sale yet");
