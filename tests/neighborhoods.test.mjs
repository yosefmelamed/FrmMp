import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

const source = await readFile(new URL('../src/components/map/neighborhoods.ts', import.meta.url), 'utf8');
const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { parseNeighborhoods } = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);

test('loads all official Denver neighborhoods including multipart geometry', async () => {
  const data = JSON.parse(await readFile(new URL('../public/denver-neighborhoods.geojson', import.meta.url), 'utf8'));
  const areas = parseNeighborhoods(data);
  assert.equal(areas.length, 78);
  assert.ok(areas.some(area => area.name === 'West Colfax'));
  assert.ok(areas.some(area => area.polygons.length > 1));
  assert.equal(new Set(areas.map(area => area.id)).size, areas.length);
});

test('preserves polygon holes and longitude/latitude order', () => {
  const ring = [[-105, 39], [-104, 39], [-104, 40], [-105, 39]];
  const [area] = parseNeighborhoods({ features: [{
    properties: { NBHD_ID: 1, NBHD_NAME: 'Test' },
    geometry: { type: 'Polygon', coordinates: [ring, ring] },
  }] });
  assert.equal(area.polygons[0].length, 2);
  assert.deepEqual(area.coords[0], { lng: -105, lat: 39 });
});

test('rejects malformed or duplicate neighborhoods', () => {
  const feature = {
    properties: { NBHD_ID: 1, NBHD_NAME: 'Test' },
    geometry: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] },
  };
  assert.throws(() => parseNeighborhoods({ features: [feature, feature] }));
  assert.throws(() => parseNeighborhoods({ features: [{ ...feature, geometry: { type: 'Polygon', coordinates: [] } }] }));
});
