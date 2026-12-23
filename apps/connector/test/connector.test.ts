import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import type { AddressInfo } from 'node:net';
import { createServer } from '../src/server.ts';
import { httpServer } from '../src/http.ts';

const parse = (r: any) => JSON.parse(r.content[0].text);

describe('connector over MCP', () => {
  const client = new Client({ name: 'test', version: '1' });
  beforeAll(async () => {
    const [a, b] = InMemoryTransport.createLinkedPair();
    await Promise.all([createServer().connect(a), client.connect(b)]);
  });

  it('lists the tools and the review prompt', async () => {
    const { tools } = await client.listTools();
    expect(tools.map(t => t.name).sort()).toEqual(['coach_prompt', 'find_recipe', 'get_term', 'list_categories', 'search_terms']);
    expect(tools.every(t => t.annotations?.readOnlyHint)).toBe(true);
    const { prompts } = await client.listPrompts();
    expect(prompts.map(p => p.name)).toContain('prompt_review');
  });

  it('coaches a vague prompt', async () => {
    const out = parse(await client.callTool({ name: 'coach_prompt', arguments: { prompt: 'the camera slowly moves toward her face and the text bounces in' } }));
    expect(out.suggestions.length).toBeGreaterThan(0);
    expect(out.suggestions[0].terms[0].demo).toMatch(/#\/term\//);
    expect(out.improved_prompt).not.toBe('');
  });

  it('sends follow-up questions with terms that need detail', async () => {
    const out = parse(await client.callTool({ name: 'coach_prompt', arguments: { prompt: 'open on a shape morph, then the letters show up one by one' } }));
    expect(out.terms_already_used[0].follow_up_questions[0]).toMatchObject({ ask: 'What shape to what shape?', wording: 'from {a} to {b}' });
    expect(out.suggestions[0].follow_up_questions.length).toBeGreaterThan(0);
    const term = parse(await client.callTool({ name: 'get_term', arguments: { term: 'shape morph' } }));
    expect(term.follow_up_questions.length).toBe(3);
  });

  it('gets a term by another name', async () => {
    const out = parse(await client.callTool({ name: 'get_term', arguments: { term: 'American night' } }));
    expect(out.id).toBe('dayfornight');
  });

  it('says when a term is missing and offers close ones', async () => {
    const r: any = await client.callTool({ name: 'get_term', arguments: { term: 'zzzz nothing' } });
    expect(r.isError).toBe(true);
  });

  it('searches and lists categories', async () => {
    const hits = parse(await client.callTool({ name: 'search_terms', arguments: { query: 'whoosh', category: 'Sound effects' } }));
    expect(hits[0].category).toBe('Sound effects');
    const cats = parse(await client.callTool({ name: 'list_categories', arguments: {} }));
    expect(cats.reduce((n: number, c: any) => n + c.terms, 0)).toBeGreaterThan(1300);
  });

  it('finds a recipe for an effect goal', async () => {
    const all = parse(await client.callTool({ name: 'find_recipe', arguments: {} }));
    expect(all.length).toBeGreaterThan(0);
    const hit = parse(await client.callTool({ name: 'find_recipe', arguments: { goal: 'make the punch hit hard' } }));
    expect(hit.length).toBeGreaterThan(0);
    expect(hit[0].phases.length).toBeGreaterThan(0);
  });
});

describe('connector over HTTP', () => {
  let url: URL;
  beforeAll(async () => {
    await new Promise<void>(r => httpServer.listen(0, r));
    url = new URL(`http://127.0.0.1:${(httpServer.address() as AddressInfo).port}/mcp`);
  });
  afterAll(() => new Promise<void>(r => httpServer.close(() => r())));

  it('answers a real tool call', async () => {
    const client = new Client({ name: 'http-test', version: '1' });
    await client.connect(new StreamableHTTPClientTransport(url));
    const out = parse(await client.callTool({ name: 'search_terms', arguments: { query: 'dolly zoom' } }));
    expect(out[0].name).toMatch(/dolly zoom/i);
    await client.close();
  });
});
