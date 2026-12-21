export type Coordinate = { lat: number; lng: number };

export type Neighborhood = {
  id: number;
  name: string;
  color: string;
  polygons: Coordinate[][][];
  coords: Coordinate[];
};

const COLORS = ['#b45309', '#0e7490', '#15803d', '#6d28d9', '#be185d', '#2563eb'];

export function parseNeighborhoods(data: unknown): Neighborhood[] {
  if (!data || typeof data !== 'object' || !('features' in data) || !Array.isArray(data.features)) {
    throw new Error('Invalid neighborhood data');
  }

  const ids = new Set<number>();
  const neighborhoods: Neighborhood[] = data.features.map((feature: unknown) => {
    if (!feature || typeof feature !== 'object' || !('properties' in feature) || !('geometry' in feature)) {
      throw new Error('Invalid neighborhood feature');
    }
    const properties = feature.properties;
    const geometry = feature.geometry;
    if (!properties || typeof properties !== 'object' || !('NBHD_ID' in properties) ||
        typeof properties.NBHD_ID !== 'number' || ids.has(properties.NBHD_ID) ||
        !('NBHD_NAME' in properties) || typeof properties.NBHD_NAME !== 'string' || !properties.NBHD_NAME.trim() ||
        !geometry || typeof geometry !== 'object' || !('type' in geometry) || !('coordinates' in geometry)) {
      throw new Error('Invalid neighborhood properties or geometry');
    }
    const rawPolygons = geometry.type === 'Polygon' ? [geometry.coordinates] :
      geometry.type === 'MultiPolygon' ? geometry.coordinates : null;
    if (!Array.isArray(rawPolygons) || rawPolygons.length === 0) throw new Error('Invalid neighborhood polygons');

    const polygons: Coordinate[][][] = rawPolygons.map((polygon: unknown) => {
      if (!Array.isArray(polygon) || polygon.length === 0) throw new Error('Invalid neighborhood polygon');
      return polygon.map((ring: unknown) => {
        if (!Array.isArray(ring) || ring.length < 4) throw new Error('Invalid neighborhood ring');
        return ring.map((point: unknown) => {
          if (!Array.isArray(point) || point.length < 2 ||
              typeof point[0] !== 'number' || !Number.isFinite(point[0]) ||
              typeof point[1] !== 'number' || !Number.isFinite(point[1])) {
            throw new Error('Invalid neighborhood coordinate');
          }
          return { lng: point[0], lat: point[1] };
        });
      });
    });
    ids.add(properties.NBHD_ID);
    return {
      id: properties.NBHD_ID,
      name: properties.NBHD_NAME,
      color: COLORS[properties.NBHD_ID % COLORS.length],
      polygons,
      coords: polygons.flat(2),
    };
  });
  if (neighborhoods.length === 0) throw new Error('No neighborhoods found');
  return neighborhoods.sort((a, b) => a.name.localeCompare(b.name));
}
