/* Stand-in for the free and Pro check. There are no accounts or payments yet, so this keeps a pretend plan on the
   device and the preview lets you switch it. When the real check exists, replace the bodies of these functions;
   nothing else in the app reads the plan directly. */
import type { RecipeAccess } from '@motion-lingo/coach';
import { load, save } from './lib.ts';

export type Plan = 'free' | 'pro';
interface PlanState { plan: Plan; recipesLeft: number }
const get = (): PlanState => ({ plan: 'free', recipesLeft: 1, ...load<Partial<PlanState>>('plan', {}) });

export const access: RecipeAccess & { isPro(): boolean; recipesLeft(): number; pretend(plan: Plan, recipesLeft?: number): void } = {
  isPro: () => get().plan === 'pro',
  recipesLeft: () => get().recipesLeft,
  /** Pro, or a free recipe left. */
  canBuildRecipe: () => get().plan === 'pro' || get().recipesLeft > 0,
  /** Spends a free recipe (Pro is unlimited). */
  useRecipe: () => { const s = get(); if (s.plan !== 'pro') save('plan', { ...s, recipesLeft: Math.max(0, s.recipesLeft - 1) }); },
  /** Preview only: act as someone on this plan. */
  pretend: (plan, recipesLeft = 0) => save('plan', { plan, recipesLeft })
};
