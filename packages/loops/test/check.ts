import { expect, it } from 'vitest';
import { compile, loops, still } from '../src/index.ts';

export const SHARDS = 4;
/** Checks every fourth loop, so four test files can share the work across cores. */
export const checkShard = (shard: number) => it.each(loops.filter((_, i) => i % SHARDS === shard).map(l => [l.id, l] as const))('%s draws cleanly and moves', (_, loop) => {
  const svg = compile(loop);
  expect(svg).not.toMatch(/NaN|undefined|Infinity/);
  expect(svg).toContain('<animate');
  expect(svg.length).toBeLessThan(260_000);
  expect(still(loop)).not.toMatch(/<animate|NaN|undefined/);
});
