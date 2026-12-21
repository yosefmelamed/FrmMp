import type { Amenity, AmenityCategory } from '@/types';

// Coordinates are approximate Census address-range geocodes, not verified entrances.
export const CHABAD_LOCATIONS: Amenity[] = [
  { id: 'chabad-south-denver', name: 'Chabad of South Denver', address: '2319 S Josephine St, Denver, CO 80210', lat: 39.674473, lng: -104.958018 },
  { id: 'chabad-auraria', name: 'Chabad of Auraria Campus', address: '450 S Krameria St, Denver, CO 80224', lat: 39.708384, lng: -104.916347 },
  { id: 'chabad-denver-north', name: 'The Jewish Life Center (Chabad Denver North)', address: '2050 N Uinta St, Denver, CO 80238', lat: 39.748339, lng: -104.892762 },
  { id: 'chabad-aurora', name: 'Ohr Avner (Aurora)', address: '11100 E Mississippi Ave, Aurora, CO 80012', lat: 39.696520, lng: -104.858831 },
  { id: 'chabad-south-metro', name: 'Chabad of South Metro Denver', address: '9950 Lone Tree Pkwy, Lone Tree, CO 80124', lat: 39.535943, lng: -104.902108 },
  { id: 'chabad-northwest-metro', name: 'Chabad of NW Metro Denver', address: '4505 W 112th Ave, Westminster, CO 80031', lat: 39.899773, lng: -105.044903 },
  { id: 'chabad-broomfield', name: 'Chabad of Broomfield', address: '3800 W 144th Ave, B1400, Broomfield, CO 80023', lat: 39.957576, lng: -105.037732 },
  { id: 'chabad-longmont', name: 'Chabad Jewish Center of Longmont', address: '1053 Neon Forest Circle, Longmont, CO 80504', lat: 40.133863, lng: -105.105365 },
  { id: 'chabad-cu-boulder', name: 'Chabad of University of Colorado', address: '909 14th St, Boulder, CO 80302', lat: 40.003908, lng: -105.275030 },
  { id: 'chabad-boulder-county', name: 'Boulder County Center for Judaism', address: '2810 Jay Road, Boulder, CO 80301', lat: 40.050969, lng: -105.258802 },
  { id: 'chabad-northern-colorado', name: 'Chabad of Northern Colorado and CSU', address: '1121 W Prospect Rd, Suite 140, Fort Collins, CO 80526', lat: 40.567193, lng: -105.096586 },
  { id: 'chabad-vail', name: 'Chabad Jewish Center of Vail', address: '450 E Lionshead Circle, Vail, CO 81657', lat: 39.644075, lng: -106.386343 },
  { id: 'chabad-aspen', name: 'Chabad Jewish Community Center of Aspen', address: '435 W Main St, Aspen, CO 81611', lat: 39.192187, lng: -106.826827 },
].map(location => ({
  ...location,
  category: 'jewish_center' as const,
  denomination: 'Chabad-Lubavitch',
  description: 'Address has not been independently verified. Map pin is approximate; confirm before visiting.',
  tags: ['Chabad'],
}));

function normalizedAddress(address: string): string {
  const abbreviations: Record<string, string> = {
    street: 'st', avenue: 'ave', road: 'rd', circle: 'cir',
    parkway: 'pkwy', boulevard: 'blvd', suite: 'ste',
  };
  return address.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/).filter(Boolean).map(part => abbreviations[part] ?? part).join(' ');
}

export function isChabadLocation(amenity: Amenity): boolean {
  return Boolean(
    amenity.denomination?.toLowerCase().includes('chabad') ||
    amenity.name.toLowerCase().includes('chabad') ||
    amenity.tags?.some(tag => tag.toLowerCase() === 'chabad') ||
    ((amenity.category === 'synagogue' || amenity.category === 'jewish_center') &&
      CHABAD_LOCATIONS.some(location => normalizedAddress(location.address) === normalizedAddress(amenity.address)))
  );
}

export function mergeChabadLocations(amenities: Amenity[], categories?: AmenityCategory[]): Amenity[] {
  if (categories?.length && !categories.includes('jewish_center')) return amenities;
  const addresses = new Set(amenities.map(a => normalizedAddress(a.address)));
  const ids = new Set(amenities.map(a => a.id));
  const names = new Set(amenities.map(a => a.name.trim().toLowerCase()));
  return [...amenities, ...CHABAD_LOCATIONS.filter(a =>
    !ids.has(a.id) && !addresses.has(normalizedAddress(a.address)) && !names.has(a.name.trim().toLowerCase())
  )];
}
