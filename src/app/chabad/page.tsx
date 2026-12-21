import Link from 'next/link';
import { ExternalLink, MapPin } from 'lucide-react';
import { getAmenities } from '@/lib/api';
import { isChabadLocation } from '@/lib/chabad';

export const metadata = { title: 'Chabad Locations in Colorado — Jewish Denver' };

export default async function ChabadPage() {
  const amenities = await getAmenities(['synagogue', 'jewish_center']);
  const locations = amenities.filter(isChabadLocation).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-5 py-10">
          <h1 className="text-2xl font-bold text-zinc-900">Chabad Locations in Colorado</h1>
          <p className="text-sm text-zinc-500 mt-2">
            This list may be incomplete or out of date. Addresses have not been independently verified and
            map pins are approximate. Please confirm details before visiting.
          </p>
          <p className="text-sm text-zinc-500 mt-2">
            Based on the{' '}
            <a href="https://claude.ai/artifact/P3Z9VkhjcLsAaaB7vrJazK#2e8ff9e7-5338"
              target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
              shared Colorado locations list
            </a>{' '}
            and the app&apos;s existing listings.
          </p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-5 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {locations.map(location => (
            <div key={location.id} className="card p-4">
              <h2 className="font-semibold text-zinc-900 text-sm">{location.name}</h2>
              <p className="text-xs text-zinc-500 mt-2">{location.address}</p>
              <div className="flex items-center gap-4 mt-4">
                <Link href={`/map?amenity=${encodeURIComponent(location.id)}`}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                  <MapPin className="w-3 h-3" /> View on map
                </Link>
                {location.website && (
                  <a href={location.website} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                    Website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        <section className="mt-8">
          <h2 className="text-lg font-bold text-zinc-900">Locations without a confirmed address</h2>
          <p className="text-sm text-zinc-500 mt-2">
            Chabad of Golden and Chabad of Steamboat Springs have no address in the shared list.
            The Colorado Springs listing has conflicting addresses. These are not pinned on the map.
            Consult the{' '}
            <a href="https://www.chabad.org/jewish-centers/state/Colorado" target="_blank"
              rel="noopener noreferrer" className="text-blue-600 hover:underline">Colorado Chabad directory</a>{' '}
            for more information.
          </p>
        </section>
      </div>
    </div>
  );
}
