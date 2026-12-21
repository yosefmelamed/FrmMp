export type RouteOrigin = string | { lat: number; lng: number };

export interface DirectionsRequest {
  origin: RouteOrigin;
  destination: string;
  intermediates?: { location: string }[];
}

export interface DirectionsLeg {
  distance?: string;
  duration?: string;
  steps: { instructions: string; distance?: string }[];
}

export interface DirectionsSummary {
  distance?: string;
  duration?: string;
  warnings: string[];
  legs: DirectionsLeg[];
}

export const MAX_ROUTE_STOPS = 27;

export function buildItineraryRequest(addresses: string[]): DirectionsRequest {
  if (addresses.length < 2 || addresses.length > MAX_ROUTE_STOPS || addresses.some(address => !address.trim())) {
    throw new Error('An itinerary route needs 2 to 27 stops with addresses.');
  }
  return {
    origin: addresses[0],
    destination: addresses[addresses.length - 1],
    intermediates: addresses.slice(1, -1).map(location => ({ location })),
  };
}

export interface GoogleRoute {
  path?: { lat: number; lng: number }[];
  localizedValues?: { distance?: string; duration?: string };
  warnings?: string[];
  legs?: {
    endLocation?: { lat: number; lng: number };
    localizedValues?: { distance?: string; duration?: string };
    steps?: { instructions?: string; localizedValues?: { distance?: string } }[];
  }[];
  createPolylines(): { setMap(map: object | null): void }[];
}

export interface RoutesLibrary {
  Route: {
    computeRoutes(request: {
      origin: RouteOrigin;
      destination: string;
      intermediates?: { location: string }[];
      travelMode: 'DRIVING';
      fields: string[];
    }): Promise<{ routes?: GoogleRoute[] }>;
  };
}

export function summarizeRoute(route: GoogleRoute): DirectionsSummary {
  const legs = (route.legs ?? []).map(leg => ({
    distance: leg.localizedValues?.distance,
    duration: leg.localizedValues?.duration,
    steps: (leg.steps ?? []).map(step => ({
      instructions: step.instructions ?? '',
      distance: step.localizedValues?.distance,
    })).filter(step => step.instructions),
  }));
  return {
    distance: route.localizedValues?.distance,
    duration: route.localizedValues?.duration,
    warnings: route.warnings ?? [],
    legs,
  };
}
