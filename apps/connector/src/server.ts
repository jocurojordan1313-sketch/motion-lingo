// Chamotion Lingo MCP server. One catalog, exposed as read-only tools so Claude (or any MCP client)
// can coach a prompt with the right motion and design terms. No AI runs here: the person's own
// Claude or ChatGPT account does the thinking, this server only supplies the vocabulary.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { questions, terms, triggers, recipes, guides, sources, CATEGORIES } from '@motion-lingo/catalog';
import type { FollowUp, Term, Recipe } from '@motion-lingo/catalog';
import { find, warm, apply, namedTerms, questionsForHit, recipeSentence, LEVELS } from '@motion-lingo/coach';
import type { Hit, Level } from '@motion-lingo/coach';

/** Where each term's looping demo lives. Override with CHAMOTION_APP_URL once the app has a home. */
export const APP_URL = process.env.CHAMOTION_APP_URL || 'https://claude.ai/artifact/6ZZBJ9T9Cv9MQ2TKtvg7zE';

const byId = new Map(terms.map(t => [t.id, t]));
/** Compile all patterns once per process (Workers: during start-up, which has its own 1 s budget). */
warm(terms, { triggers, recipes, guides });
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Short card used in lists. */
export function brief(t: Term) {
  return { id: t.id, name: t.name, category: t.cat, description: t.desc, prompt_wording: t.snippet };
}

/** Optional questions that pin a term down, with how to word the answer. */
export function followUps(qs: FollowUp[]) {
  return qs.map(q => ({ ask: q.ask, options: q.options.map(o => o.label), example: q.options.length ? undefined : [q.placeholder, q.placeholder2].filter(Boolean).join(' / '), wording: q.say }));
}

/** Everything about one term, with its related terms resolved to names. */
export function detail(t: Term) {
  return {
    ...brief(t),
    also_called: t.aliases,
    tools: t.tools,
    replaces_vague_wording: t.swap,
    follow_up_questions: t.asks ? followUps(t.asks.map(id => questions[id]!)) : undefined,
    related: (t.related || []).map(id => byId.get(id)).filter((r): r is Term => !!r).map(r => ({ id: r.id, name: r.name })),
    demo: `${APP_URL}#/term/${t.id}`,
    learn: t.learn,
  };
}

/** Find a term by id, exact name or alias. */
export function lookup(q: string): Term | undefined {
  const k = norm(q);
  return byId.get(q) || terms.find(t => norm(t.name) === k) || terms.find(t => t.aliases.some(a => norm(a) === k));
}

/** Ranked text search over names, aliases and descriptions. */
export function search(query: string, category?: string, limit = 10): Term[] {
  const words = norm(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  const pool = category ? terms.filter(t => t.cat === category) : terms;
  const scored = pool.map(t => {
    const name = norm(t.name), alias = norm(t.aliases.join(' ')), desc = norm(t.desc);
    let s = 0;
    if (name === words.join(' ')) s += 20;
    for (const w of words) {
      if (name.split(' ').includes(w)) s += 6; else if (name.includes(w)) s += 4;
      if (alias.includes(w)) s += 3;
      if (desc.includes(w)) s += 1;
    }
    return [t, s] as const;
  }).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  return scored.slice(0, limit).map(([t]) => t);
}

/** Run the coach over a prompt and return suggestions plus a rewritten prompt using the top pick per phrase. */
export function coach(text: string, level: Level = 'balanced') {
  const hits = find(text, terms, { triggers, recipes, guides, level });
  const picks = hits.filter(h => h.terms.length && h.kind !== 'recipe' && h.kind !== 'guide').map(h => ({ hit: h, term: h.terms[0] }));
  const open = (h: Hit) => (h.terms[0] ? questionsForHit(text, h, h.terms[0], questions).map(a => a.q) : []);
  const named = namedTerms(text, terms, questions, { taken: hits }).slice(0, 3);
  return {
    suggestions: hits.map(h => ({
      phrase: h.phrase,
      kind: h.kind,
      terms: h.terms.slice(0, 3).map((t, i) => ({ ...brief(t), why: h.why[i] || [], demo: `${APP_URL}#/term/${t.id}` })),
      follow_up_questions: open(h).length ? followUps(open(h)) : undefined,
      recipe: h.recipe ? { id: h.recipe.id, goal: h.recipe.goal, sentence: recipeSentence(h.recipe, terms) } : undefined,
      choices: h.guide ? h.guide.options.map(o => ({ label: o.label, hint: o.hint, wording: o.phrase })) : undefined,
    })),
    terms_already_used: named.length ? named.map(n => ({ id: n.term.id, name: n.term.name, follow_up_questions: followUps(n.asks.map(a => a.q)) })) : undefined,
    improved_prompt: picks.length ? apply(text, picks) : text,
  };
}

function recipeOut(r: Recipe) {
  return {
    id: r.id, goal: r.goal, medium: r.medium, sentence: recipeSentence(r, terms),
    phases: r.phases.map(p => ({ name: p.name, steps: p.items.map(([id, note]) => ({ term: id ? byId.get(id)?.name : null, note })) })),
  };
}

const json = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] });
const readOnly = { readOnlyHint: true, openWorldHint: false };

export function createServer() {
  const server = new McpServer(
    { name: 'chamotion-lingo', version: '0.1.0' },
    { instructions: 'Chamotion Lingo knows the names of motion, animation, editing, camera, lighting, colour, VFX and sound techniques. When someone plans or prompts for an animation, edit, shot, effect or sound, call coach_prompt on their wording first and offer the suggested terms (with the demo links) before running the prompt. Use search_terms or get_term when they ask what something is called or what a term means, and find_recipe when they describe an effect goal like "make a hit feel heavy". Results can carry follow_up_questions, short optional questions that make a term precise ("What shape to what shape?"). First answer them yourself from what you already know about the project, such as brand colours, fonts or a brief. Ask the person only what is still open and would change the result, at most three questions in one message, and say they can skip them. Put each answer straight after its term in the prompt using the given wording, never at the end of the prompt.' },
  );

  server.registerTool('coach_prompt', {
    title: 'Coach a prompt',
    description: 'Find vague wording, goals and feelings in a creative prompt and suggest the precise motion and design terms, with reasons, demo links, effect recipes, optional follow-up questions for terms that need more detail, and an improved prompt.',
    inputSchema: {
      prompt: z.string().min(1).max(8000).describe('The prompt or brief to check.'),
      pickiness: z.enum(['light', 'balanced', 'eager']).optional().describe('light = only strong matches, eager = more ideas. Default balanced.'),
    },
    annotations: readOnly,
  }, async ({ prompt, pickiness }) => json(coach(prompt, pickiness)));

  server.registerTool('search_terms', {
    title: 'Search terms',
    description: 'Search the term library by words, e.g. "slow zoom" or "glitchy transition". Returns the best matching terms.',
    inputSchema: {
      query: z.string().min(1).max(200),
      category: z.enum(CATEGORIES).optional().describe('Limit to one category.'),
      limit: z.number().int().min(1).max(30).optional(),
    },
    annotations: readOnly,
  }, async ({ query, category, limit }) => json(search(query, category, limit).map(brief)));

  server.registerTool('get_term', {
    title: 'Get a term',
    description: 'Full entry for one term by id, name or another name for it: description, prompt wording, follow-up questions, tools, related terms and a link to its looping demo.',
    inputSchema: { term: z.string().min(1).max(120) },
    annotations: readOnly,
  }, async ({ term }) => {
    const t = lookup(term);
    if (t) return json(detail(t));
    const close = search(term, undefined, 5).map(x => x.name);
    return { content: [{ type: 'text' as const, text: `No term called "${term}".${close.length ? ` Closest: ${close.join(', ')}.` : ''}` }], isError: true };
  });

  server.registerTool('list_categories', {
    title: 'List categories',
    description: 'The term categories with how many terms each has, and the books and video searches each category is drawn from.',
    annotations: readOnly,
  }, async () => json(CATEGORIES.map(c => ({ category: c, terms: terms.filter(t => t.cat === c).length, books: sources[c]?.books || [] }))));

  server.registerTool('find_recipe', {
    title: 'Find an effect recipe',
    description: 'Step-by-step technique recipes for an effect goal, e.g. "make a hit feel powerful" or "satisfying button press". Leave goal empty to list all recipes.',
    inputSchema: { goal: z.string().max(300).optional() },
    annotations: readOnly,
  }, async ({ goal }) => {
    if (!goal) return json(recipes.map(r => ({ id: r.id, goal: r.goal, medium: r.medium })));
    const hit = recipes.filter(r => r.cues.some(c => new RegExp(c, 'i').test(goal)));
    const words = norm(goal).split(' ');
    const loose = hit.length ? hit : recipes.filter(r => words.some(w => w.length > 3 && norm(r.goal).includes(w)));
    return json(loose.map(recipeOut));
  });

  server.registerPrompt('prompt_review', {
    title: 'Review my prompt first',
    description: 'Check a creative prompt for better terms before running it.',
    argsSchema: { prompt: z.string() },
  }, ({ prompt }) => ({
    messages: [{ role: 'user', content: { type: 'text', text: `Before running this, call coach_prompt on it. Show me the suggested prompt, the terms you changed and why (with demo links), and wait for me to confirm, edit or skip.\n\n${prompt}` } }],
  }));

  return server;
}

export { LEVELS };
