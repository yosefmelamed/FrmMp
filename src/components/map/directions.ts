export type RouteOrigin = string | { lat: number; lng: number };

export interface DirectionsRequest {
  origin: RouteOrigin;
  destination: string;
}

export interface DirectionsSummary {
  distance?: string;
  duration?: string;
  warnings: string[];
  steps: { instructions: string; distance?: string }[];
}

export interface GoogleRoute {
  path?: { lat: number; lng: number }[];
  localizedValues?: { distance?: string; duration?: string };
  warnings?: string[];
  legs?: { steps?: { instructions?: string; localizedValues?: { distance?: string } }[] }[];
  createPolylines(): { setMap(map: object | null): void }[];
}

export interface RoutesLibrary {
  Route: {
    computeRoutes(request: {
      origin: RouteOrigin;
      destination: string;
      travelMode: 'DRIVING';
      fields: string[];
    }): Promise<{ routes?: GoogleRoute[] }>;
  };
}

export function summarizeRoute(route: GoogleRoute): DirectionsSummary {
  return {
    distance: route.localizedValues?.distance,
    duration: route.localizedValues?.duration,
    warnings: route.warnings ?? [],
    steps: (route.legs ?? []).flatMap(leg => (leg.steps ?? []).map(step => ({
      instructions: step.instructions ?? '',
      distance: step.localizedValues?.distance,
    }))).filter(step => step.instructions),
  };
}
