import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

const source = await readFile(new URL('../src/components/map/directions.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { summarizeRoute, buildItineraryRequest } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);

test('preserves directions, distance, duration and warnings across legs', () => {
  const result = summarizeRoute({
    localizedValues: { distance: '5 mi', duration: '12 min' },
    warnings: ['Road closure'],
    legs: [
      { localizedValues: { duration: '3 min', distance: '1 mi' }, steps: [{ instructions: 'Head north', localizedValues: { distance: '1 mi' } }] },
      { steps: [{ instructions: 'Turn right' }] },
    ],
  });
  assert.deepEqual(result, {
    distance: '5 mi', duration: '12 min', warnings: ['Road closure'],
    legs: [
      { duration: '3 min', distance: '1 mi', steps: [{ instructions: 'Head north', distance: '1 mi' }] },
      { duration: undefined, distance: undefined, steps: [{ instructions: 'Turn right', distance: undefined }] },
    ],
  });
});

test('handles absent optional route details without inventing steps', () => {
  assert.deepEqual(summarizeRoute({ legs: [{ steps: [{}] }] }), {
    distance: undefined, duration: undefined, warnings: [],
    legs: [{ distance: undefined, duration: undefined, steps: [] }],
  });
});

test('builds ordered routes and rejects incomplete or oversized itineraries', () => {
  assert.deepEqual(buildItineraryRequest(['First', 'Second', 'Third', 'Last']), {
    origin: 'First', destination: 'Last', intermediates: [{ location: 'Second' }, { location: 'Third' }],
  });
  assert.equal(buildItineraryRequest(Array.from({ length: 27 }, (_, i) => `Stop ${i}`)).intermediates.length, 25);
  assert.throws(() => buildItineraryRequest(['One']));
  assert.throws(() => buildItineraryRequest(['One', ' ']));
  assert.throws(() => buildItineraryRequest(Array(28).fill('Stop')));
});
