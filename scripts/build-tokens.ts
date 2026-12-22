// Builds packages/brand/src/tokens.css from tokens.json. Run: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../packages/brand/src/', import.meta.url);
const t = JSON.parse(readFileSync(new URL('tokens.json', dir), 'utf8'));
const lines: string[] = [];
const val = (v: unknown) => (Array.isArray(v) ? `light-dark(${v[0]}, ${v[1]})` : String(v));
const group = (name: string, obj: Record<string, unknown>) => {
  for (const [k, v] of Object.entries(obj)) if (!k.startsWith('$')) lines.push(`  --${name}-${k}: ${val(v)};`);
};
for (const g of ['font', 'color', 'space', 'radius', 'border', 'shadow', 'motion', 'slot']) group(g, t[g]);

let css = `/* Generated from tokens.json by scripts/build-tokens.ts. Edit tokens.json, not this file. */
:root {
  color-scheme: light dark;
${lines.join('\n')}
}
:root[data-theme=light] { color-scheme: light; }
:root[data-theme=dark] { color-scheme: dark; }
`;
for (const [p, over] of Object.entries(t.products as Record<string, Record<string, unknown>>)) {
  css += `[data-product=${p}] {\n${Object.entries(over).map(([k, v]) => `  --color-${k}: ${val(v)};`).join('\n')}\n}\n`;
}
css += `@media (prefers-reduced-motion: reduce) {
  :root { --motion-duration-instant: 0ms; --motion-duration-fast: 0ms; --motion-duration-base: 0ms; --motion-duration-slow: 0ms; --motion-duration-page: 0ms; --motion-stagger: 0ms; }
}
`;
writeFileSync(new URL('tokens.css', dir), css);
console.log('tokens.css written:', lines.length, 'tokens');
