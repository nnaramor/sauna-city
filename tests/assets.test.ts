import { describe, expect, it } from 'vitest';

const fs = (globalThis as any).process.getBuiltinModule('node:fs');
const path = (globalThis as any).process.getBuiltinModule('node:path');

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d: any) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
}

describe('assets', () => {
  const root = 'public/assets';
  const manifest = JSON.parse(fs.readFileSync(`${root}/manifest.json`, 'utf8'));
  it('every manifest frame exists', () => {
    const srcs: string[] = [];
    for (const c of Object.values<any>(manifest.characters)) for (const p of Object.values<any>(c.parts)) for (const f of Object.values<any>(p.frames)) srcs.push(f.src);
    for (const v of Object.values<any>(manifest.venues)) for (const p of Object.values<any>(v.props)) srcs.push(p.src);
    for (const f of Object.values<any>(manifest.fx)) srcs.push(f.src);
    const missing = srcs.filter((s) => !fs.existsSync(`${root}/${s}`));
    expect(missing).toEqual([]);
  });
  it('no SVG repeats an attribute in one tag (browsers refuse to decode those)', () => {
    const bad: string[] = [];
    for (const f of walk(root).filter((f) => f.endsWith('.svg'))) {
      const svg = fs.readFileSync(f, 'utf8');
      for (const tag of svg.match(/<[a-zA-Z][^>]*>/g) ?? []) {
        const names = [...tag.matchAll(/\s([a-zA-Z_:][\w:.-]*)=/g)].map((m) => m[1]);
        if (new Set(names).size !== names.length) {
          bad.push(f);
          break;
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
