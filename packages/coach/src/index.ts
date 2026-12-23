export { find, padOptions, warm, apply, weave, addition, recipeSentence, recipeClause, weaveRecipe, INTENSITY, detectMedia, LEVELS } from './find.ts';
export type { Hit, HitKind, Level, FindOptions, RecipeChoice } from './find.ts';
export { parseBrief, projectFacts, buildContext, projectPicks, parseHandoff, LEX } from './context.ts';
export type { Project, ProjectContext, ProjectPick, ProjectFacts, ParsedBrief, ParamKind, Handoff } from './context.ts';
export { questionsFor, questionsForHit, detailText, answerText, answerFor, namedTerms, addDetails, sentenceAround } from './followups.ts';
export type { Ask, Answer, Answers, NamedTerm } from './followups.ts';
export { buildGuide, guideAreas } from './guide.ts';
export type { GuidePicks, GuideResult } from './guide.ts';
