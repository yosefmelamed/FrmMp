import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

const source = await readFile(new URL('../src/components/map/directions.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { summarizeRoute } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);

test('preserves directions, distance, duration and warnings across legs', () => {
  const result = summarizeRoute({
    localizedValues: { distance: '5 mi', duration: '12 min' },
    warnings: ['Road closure'],
    legs: [
      { steps: [{ instructions: 'Head north', localizedValues: { distance: '1 mi' } }] },
      { steps: [{ instructions: 'Turn right' }] },
    ],
  });
  assert.deepEqual(result, {
    distance: '5 mi', duration: '12 min', warnings: ['Road closure'],
    steps: [{ instructions: 'Head north', distance: '1 mi' }, { instructions: 'Turn right', distance: undefined }],
  });
});

test('handles absent optional route details without inventing steps', () => {
  assert.deepEqual(summarizeRoute({ legs: [{ steps: [{}] }] }), {
    distance: undefined, duration: undefined, warnings: [], steps: [],
  });
});
