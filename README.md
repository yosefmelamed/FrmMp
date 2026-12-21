# Jewish Community NYC — Next.js App

A full-featured community hub for NYC's Jewish community, built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Interactive Map** — Google Maps integration with custom markers, tooltips/info windows, and category filtering
- **Driving directions** — route previews and written steps for individual places, ordered itineraries and quick routes
- **Itinerary Planner** — drag-and-drop stop management with drive-time calculations
- **Drive Time Calculator** — select any two locations and get estimated drive time + distance
- **Synagogues Directory** — filterable by denomination with detailed info
- **Kosher Food Guide** — restaurants, groceries, bakeries, butchers with certification info
- **Resources Page** — events calendar, online resources, schools & community orgs
- **Colorado Chabad Locations** — filterable on Resources and the map, with approximate map pins

## Mock / Real API Toggle

All data fetching is centralized in `src/lib/api/index.ts`.  
Mock data lives in `src/lib/mock/data.ts`.

**To use mock data** (default): `NEXT_PUBLIC_USE_MOCK_DATA=true`  
**To use real APIs**: `NEXT_PUBLIC_USE_MOCK_DATA=false`

When switching to real APIs, implement the functions in `src/lib/api/index.ts` — the interface is already defined, just replace the mock branches.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create env file
cp .env.example .env.local

# 3. Edit .env.local:
#    - Set NEXT_PUBLIC_USE_MOCK_DATA=true for mock data
#    - Add your Google Maps API key when ready
#    - Add your backend API URL when ready

# 4. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_USE_MOCK_DATA` | `true` | Use mock data (true) or real APIs (false) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | — | Google Maps JavaScript API key |
| `NEXT_PUBLIC_API_BASE_URL` | — | Your backend API base URL |

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home page
│   ├── map/page.tsx          # Interactive community map
│   ├── synagogues/page.tsx   # Synagogue directory
│   ├── kosher/page.tsx       # Kosher food guide
│   └── resources/page.tsx    # Community resources
├── components/
│   ├── layout/               # Navbar, Footer
│   ├── map/                  # MapComponent, Filters, ItinerarySidebar
│   └── ui/                   # AmenityCard, CategoryBadge, etc.
├── lib/
│   ├── api/index.ts          # ← Centralized API layer (mock/real toggle)
│   └── mock/data.ts          # ← All mock data lives here
└── types/index.ts            # TypeScript types
```

## Google Maps Setup

1. Enable the **Maps JavaScript API** and **Distance Matrix API** in Google Cloud Console
2. Create an API key and add it to `.env.local`
3. Set `NEXT_PUBLIC_USE_MOCK_DATA=false`

The map will show a stylized placeholder until a Google Maps API key is provided.

For in-app driving directions, also enable the **Routes API** in the same Google
Cloud project and allow it in the key's API restrictions. A billing account is
required and usage may incur charges. Location access requires a secure context
(HTTPS or localhost) and the user's permission. The selected origin and destination
are sent to Google. Directions are a preview, not live navigation; verify addresses
before traveling, especially for unverified Chabad listings. Itinerary routes start
at the first stop and follow the listed order, with up to 27 stops per route.

## Denver neighborhood boundaries

The map's Areas layer uses the City and County of Denver's
[statistical neighborhood boundaries](https://www.arcgis.com/home/item.html?id=3e57d472afbf4326867c1a4c9d4e7c91).
The bundled GeoJSON is a snapshot of the city's dataset, retrieved on December 21, 2026.
It covers Denver's 78 statistical neighborhoods, not neighboring municipalities.
The source's terms and accuracy limitations apply; it is not for engineering purposes.

## Colorado Chabad locations

The Chabad directory and map include the app's existing records and locations from the
[shared list](https://claude.ai/artifact/P3Z9VkhjcLsAaaB7vrJazK#2e8ff9e7-5338).
The list may be incomplete and addresses have not been independently verified.
New map coordinates were obtained from the U.S. Census Bureau's
[geocoder](https://www.census.gov/data/developers/data-sets/Geocoding-services.html)
on December 21, 2026; address-range geocodes are approximate, not verified entrances.
Listings with missing or conflicting addresses are not mapped. Confirm details before visiting.

## Connecting Your Backend

Replace the real API branches in `src/lib/api/index.ts`:

```typescript
// Example: replace mock branch with real call
export async function getAmenities(categories?: AmenityCategory[]): Promise<Amenity[]> {
  if (USE_MOCK) { /* ... existing mock ... */ }
  // Your real API:
  const query = categories ? `?categories=${categories.join(',')}` : '';
  return apiFetch<Amenity[]>(`/api/amenities${query}`);
}
```

The `apiFetch` helper uses `NEXT_PUBLIC_API_BASE_URL` as the base.
