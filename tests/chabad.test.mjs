import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/chabad.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { CHABAD_LOCATIONS, isChabadLocation, mergeChabadLocations } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);

test('merges locations without duplicating an existing address or name', () => {
  const existing = [
    { id: 'existing', name: 'Existing center', address: '2319 S Josephine Street, Denver, CO 80210', category: 'synagogue' },
    { id: 'existing-name', name: 'Chabad of Broomfield', address: 'Another address', category: 'jewish_center' },
  ];
  const merged = mergeChabadLocations(existing);
  assert.equal(merged.length, existing.length + CHABAD_LOCATIONS.length - 2);
  assert.equal(merged.filter(a => a.name === 'Chabad of South Denver').length, 0);
  assert.equal(merged.filter(a => a.name === 'Chabad of Broomfield').length, 1);
  assert.equal(isChabadLocation(existing[0]), true);
  assert.equal(isChabadLocation({ name: 'Unrelated', address: 'Another address' }), false);
  assert.equal(isChabadLocation({ name: 'Mikvah', category: 'mikveh', address: existing[0].address }), false);
});

test('respects category filters and includes unique Colorado map coordinates', () => {
  assert.deepEqual(mergeChabadLocations([], ['synagogue']), []);
  const centers = mergeChabadLocations([], ['jewish_center']);
  assert.equal(centers.length, CHABAD_LOCATIONS.length);
  assert.equal(new Set(centers.map(a => a.id)).size, centers.length);
  assert.ok(centers.every(a => a.lat >= 37 && a.lat <= 41 && a.lng >= -109.1 && a.lng <= -102));
});
