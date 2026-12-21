'use client';

import { useState } from 'react';
import type { Amenity, ItineraryStop } from '@/types';
import { CATEGORY_CONFIG } from '@/components/ui/CategoryBadge';
import DirectionsResult from './DirectionsResult';
import { buildItineraryRequest, MAX_ROUTE_STOPS, type DirectionsRequest, type DirectionsSummary } from './directions';
import { Route, Trash2, Clock, X, Navigation, ChevronLeft, Map as MapIcon, List, ExternalLink } from 'lucide-react';
import clsx from 'clsx';

interface ItineraryPanelProps {
  stops: ItineraryStop[];
  onRemoveStop: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
  allAmenities: Amenity[];
  routeSource: 'place' | 'itinerary' | 'quick' | null;
  routeResult: DirectionsSummary | null;
  routeError: string | null;
  routeLoading: boolean;
  onRoute: (request: DirectionsRequest, source: 'itinerary' | 'quick') => void;
  onClearRoute: () => void;
}

export default function ItineraryPanel({
  stops, onRemoveStop, onClearAll, onClose, allAmenities,
  routeSource, routeResult, routeError, routeLoading, onRoute, onClearRoute,
}: ItineraryPanelProps) {
  const [view, setView] = useState<'list' | 'map'>('list');
  const [driveOrigin, setDriveOrigin] = useState('');
  const [driveDest, setDriveDest] = useState('');
  const from = allAmenities.find(amenity => amenity.id === driveOrigin);
  const to = allAmenities.find(amenity => amenity.id === driveDest);
  const missingStopAddress = stops.some(stop => !stop.amenity.address.trim());
  const canRouteItinerary = stops.length >= 2 && stops.length <= MAX_ROUTE_STOPS && !missingStopAddress;
  const itineraryResult = routeSource === 'itinerary' ? routeResult : null;
  const quickResult = routeSource === 'quick' ? routeResult : null;
  const googleMapsRouteUrl = stops.length >= 2
    ? `https://www.google.com/maps/dir/${stops.map(stop => encodeURIComponent(stop.amenity.address)).join('/')}`
    : null;

  const calculateItinerary = () => {
    if (!canRouteItinerary) return;
    onRoute(buildItineraryRequest(stops.map(stop => stop.amenity.address)), 'itinerary');
  };

  const showItinerary = () => {
    setView('map');
    if (canRouteItinerary && (routeSource !== 'itinerary' || (!routeResult && !routeLoading))) {
      calculateItinerary();
    } else if (!canRouteItinerary && routeSource !== null) {
      onClearRoute();
    }
  };

  return (
    <div className="flex flex-col h-full animate-slide-right">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-100">
        <button onClick={onClose} aria-label="Back to places" className="p-1 text-zinc-400 hover:text-zinc-600">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <Route className="w-3.5 h-3.5 text-blue-600" />
        <span className="text-sm font-semibold text-zinc-800 flex-1">Plan Your Visit</span>
        {stops.length > 0 && <span className="text-xs text-zinc-400">{stops.length} stops</span>}
        <button onClick={onClose} aria-label="Close itinerary" className="p-1 text-zinc-300 hover:text-zinc-500">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex border-b border-zinc-100 px-2">
        <button onClick={() => setView('list')}
          className={clsx('flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2',
            view === 'list' ? 'border-blue-600 text-blue-600' : 'border-transparent text-zinc-400')}>
          <List className="w-3.5 h-3.5" /> Itinerary
        </button>
        <button onClick={showItinerary}
          className={clsx('flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2',
            view === 'map' ? 'border-blue-600 text-blue-600' : 'border-transparent text-zinc-400')}>
          <MapIcon className="w-3.5 h-3.5" /> Directions
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {view === 'list' ? (
          <div className="p-4 space-y-3">
            {stops.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-zinc-400">No stops added yet</p>
                <p className="text-xs text-zinc-400 mt-1">Click "Add to Itinerary" on any location card</p>
              </div>
            ) : (
              <>
                {itineraryResult && (
                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-xs text-blue-600 font-semibold">Total driving route</p>
                    <p className="text-sm font-bold text-blue-800">{[itineraryResult.duration, itineraryResult.distance].filter(Boolean).join(' · ')}</p>
                  </div>
                )}
                {stops.map((stop, index) => {
                  const cfg = CATEGORY_CONFIG[stop.amenity.category];
                  const leg = itineraryResult?.legs[index];
                  return (
                    <div key={stop.amenityId}>
                      <div className="flex items-start gap-2.5 p-3 bg-white rounded-xl border border-zinc-100">
                        <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center text-base shrink-0', cfg.bg)}>{cfg.emoji}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-zinc-800">{index + 1}. {stop.amenity.name}</p>
                          <p className="text-xs text-zinc-400 mt-0.5">{stop.amenity.address}</p>
                        </div>
                        <button onClick={() => onRemoveStop(stop.amenityId)} aria-label={`Remove ${stop.amenity.name}`}
                          className="p-1 text-zinc-400 hover:text-red-500">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {index < stops.length - 1 && leg && (
                        <p className="px-4 py-1 text-xs text-zinc-500">{[leg.duration, leg.distance].filter(Boolean).join(' · ')}</p>
                      )}
                    </div>
                  );
                })}
                {stops.length > MAX_ROUTE_STOPS && (
                  <p role="alert" className="text-xs text-red-600">Routes support up to {MAX_ROUTE_STOPS} stops. Remove stops to calculate a route.</p>
                )}
                {missingStopAddress && <p role="alert" className="text-xs text-red-600">Remove stops without an address to calculate a route.</p>}
                <button onClick={calculateItinerary} disabled={!canRouteItinerary || routeLoading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl disabled:opacity-40">
                  <Clock className="w-3.5 h-3.5" />
                  {routeLoading && routeSource === 'itinerary' ? 'Calculating…' : 'Calculate Drive Times'}
                </button>
                {routeSource === 'itinerary' && routeError && <p role="alert" className="text-xs text-red-600">{routeError}</p>}
                <button onClick={showItinerary} disabled={!canRouteItinerary}
                  className="w-full flex items-center justify-center gap-2 py-2 border border-blue-200 text-blue-700 text-sm rounded-xl disabled:opacity-40">
                  <Navigation className="w-3.5 h-3.5" /> Show itinerary directions
                </button>
                <button onClick={onClearAll}
                  className="w-full py-2 text-xs text-zinc-400 hover:text-red-500 flex items-center justify-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Clear itinerary
                </button>
              </>
            )}

            <div className="pt-4 border-t border-zinc-100 space-y-2">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">Quick Drive Time</h3>
              <select aria-label="Quick route starting place" value={driveOrigin} onChange={event => {
                setDriveOrigin(event.target.value);
                if (routeSource === 'quick') onClearRoute();
              }} className="w-full text-xs border border-zinc-200 rounded-lg px-3 py-2 bg-white text-zinc-700">
                <option value="">From…</option>
                {allAmenities.map(amenity => <option key={amenity.id} value={amenity.id}>{amenity.name}</option>)}
              </select>
              <select aria-label="Quick route destination" value={driveDest} onChange={event => {
                setDriveDest(event.target.value);
                if (routeSource === 'quick') onClearRoute();
              }} className="w-full text-xs border border-zinc-200 rounded-lg px-3 py-2 bg-white text-zinc-700">
                <option value="">To…</option>
                {allAmenities.map(amenity => <option key={amenity.id} value={amenity.id}>{amenity.name}</option>)}
              </select>
              {from && to && from.id === to.id && <p className="text-xs text-red-600">Choose two different places.</p>}
              {from && to && (!from.address.trim() || !to.address.trim()) && <p role="alert" className="text-xs text-red-600">Both places need an address.</p>}
              <button onClick={() => {
                if (from && to && from.id !== to.id && from.address.trim() && to.address.trim()) {
                  onRoute({ origin: from.address, destination: to.address }, 'quick');
                }
              }} disabled={!from || !to || from.id === to.id || !from.address.trim() || !to.address.trim() || routeLoading}
                className="w-full flex items-center justify-center gap-2 py-2 bg-zinc-800 text-white text-xs font-medium rounded-lg disabled:opacity-40">
                <Navigation className="w-3 h-3" /> {routeLoading && routeSource === 'quick' ? 'Calculating…' : 'Calculate route'}
              </button>
              <p className="text-xs text-zinc-400">Addresses are sent to Google to calculate routes. Confirm addresses before visiting.</p>
              {routeSource === 'quick' && routeError && <p role="alert" className="text-xs text-red-600">{routeError}</p>}
              {quickResult && from && to && <DirectionsResult result={quickResult} stopNames={[from.name, to.name]} />}
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {stops.length < 2 ? (
              <p className="text-sm text-zinc-500">Add at least 2 stops to see a route.</p>
            ) : stops.length > MAX_ROUTE_STOPS ? (
              <p role="alert" className="text-sm text-red-600">Routes support up to {MAX_ROUTE_STOPS} stops. Remove stops to calculate a route.</p>
            ) : missingStopAddress ? (
              <p role="alert" className="text-sm text-red-600">Remove stops without an address to calculate a route.</p>
            ) : (
              <>
                <p className="text-xs text-zinc-500">Route follows your stops in the order listed. Confirm addresses before visiting.</p>
                <button onClick={calculateItinerary} disabled={routeLoading}
                  className="w-full py-2 bg-blue-600 text-white text-sm font-medium rounded-lg disabled:opacity-40">
                  {routeLoading && routeSource === 'itinerary' ? 'Calculating…' : 'Calculate route'}
                </button>
                {routeSource === 'itinerary' && routeLoading && <p role="status" className="text-sm text-zinc-500">Calculating route…</p>}
                {routeSource === 'itinerary' && routeError && <p role="alert" className="text-sm text-red-600">{routeError}</p>}
                {itineraryResult && <DirectionsResult result={itineraryResult} stopNames={stops.map(stop => stop.amenity.name)} />}
                {googleMapsRouteUrl && (
                  <a href={googleMapsRouteUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                    <ExternalLink className="w-3 h-3" /> Open route in Google Maps
                  </a>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
