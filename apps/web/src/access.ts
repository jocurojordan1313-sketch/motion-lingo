/* Stand-in for the free and Pro check. There are no accounts or payments yet, so this keeps a pretend plan on the
   device and the preview lets you switch it. When the real check exists, replace the bodies of these functions;
   nothing else in the app reads the plan directly. */
import type { RecipeAccess } from '@motion-lingo/coach';
import { load, save } from './lib.ts';

export type Plan = 'free' | 'pro';
interface PlanState { plan: Plan; recipesLeft: number; /** Week (yyyy-Www) of the last free Compact copy. */ compactWeek?: string }
const get = (): PlanState => ({ plan: 'free', recipesLeft: 1, ...load<Partial<PlanState>>('plan', {}) });

/** ISO week, such as 2026-W52. Free users get one Compact copy per week. */
export function isoWeek(d = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((+t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}

export const access: RecipeAccess & { isPro(): boolean; recipesLeft(): number; canCompact(): boolean; useCompact(): void; pretend(plan: Plan, recipesLeft?: number): void } = {
  isPro: () => get().plan === 'pro',
  recipesLeft: () => get().recipesLeft,
  /** Pro, or a free recipe left. */
  canBuildRecipe: () => get().plan === 'pro' || get().recipesLeft > 0,
  /** Spends a free recipe (Pro is unlimited). */
  useRecipe: () => { const s = get(); if (s.plan !== 'pro') save('plan', { ...s, recipesLeft: Math.max(0, s.recipesLeft - 1) }); },
  /** Pro, or this week's free Compact copy not used yet. */
  canCompact: () => get().plan === 'pro' || get().compactWeek !== isoWeek(),
  /** Spends this week's free Compact copy (Pro is unlimited). */
  useCompact: () => { const s = get(); if (s.plan !== 'pro') save('plan', { ...s, compactWeek: isoWeek() }); },
  /** Preview only: act as someone on this plan (keeps the Compact week). */
  pretend: (plan, recipesLeft = 0) => save('plan', { ...get(), plan, recipesLeft })
};
