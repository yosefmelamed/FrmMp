'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, Navigation } from 'lucide-react';
import type { DirectionsRequest, DirectionsSummary } from './directions';

interface DirectionsPanelProps {
  destination: { name: string; address: string };
  loading: boolean;
  error: string | null;
  result: DirectionsSummary | null;
  onRequest: (request: DirectionsRequest) => void;
  onClose: () => void;
}

export default function DirectionsPanel({ destination, loading, error, result, onRequest, onClose }: DirectionsPanelProps) {
  const [origin, setOrigin] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const locationRequest = useRef(0);
  const originId = useId();

  useEffect(() => () => { locationRequest.current++; }, []);

  const useCurrentLocation = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support location. Enter an address instead.');
      return;
    }
    const requestId = ++locationRequest.current;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(position => {
      if (requestId !== locationRequest.current) return;
      setLocating(false);
      onRequest({
        origin: { lat: position.coords.latitude, lng: position.coords.longitude },
        destination: destination.address,
      });
    }, positionError => {
      if (requestId !== locationRequest.current) return;
      setLocating(false);
      setLocationError(positionError.code === 1
        ? 'Location permission was denied. Allow location access or enter an address.'
        : 'Could not determine your location. Try again or enter an address.');
    }, { timeout: 15000, maximumAge: 60000 });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-100">
        <button onClick={onClose} aria-label="Back to places" className="p-1 text-zinc-400 hover:text-zinc-600">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="text-sm font-semibold text-zinc-800">Driving directions</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500">Destination</p>
          <p className="text-sm font-semibold text-zinc-800">{destination.name}</p>
          <p className="text-xs text-zinc-500">{destination.address}</p>
          <p className="text-xs text-amber-700 mt-1">Confirm the address before visiting; some listings are unverified.</p>
        </div>
        <form onSubmit={event => {
          event.preventDefault();
          const address = origin.trim();
          if (!address) return;
          locationRequest.current++;
          setLocating(false);
          setLocationError(null);
          onRequest({ origin: address, destination: destination.address });
        }} className="space-y-2">
          <label htmlFor={originId} className="text-xs font-semibold text-zinc-500">Starting address</label>
          <input id={originId} value={origin} onChange={event => setOrigin(event.target.value)}
            placeholder="Enter an address" className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm" />
          <button type="submit" disabled={!origin.trim() || loading}
            className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-40">
            Show route
          </button>
        </form>
        <button onClick={useCurrentLocation} disabled={loading || locating}
          className="w-full flex items-center justify-center gap-2 py-2 border border-zinc-200 rounded-lg text-sm text-zinc-700 disabled:opacity-40">
          <Navigation className="w-4 h-4" /> {locating ? 'Finding your location…' : 'Use my current location'}
        </button>
        <p className="text-xs text-zinc-400">Your starting point and destination are sent to Google to calculate the route.</p>
        {locationError && <p role="alert" className="text-sm text-red-600">{locationError}</p>}
        {loading && <p role="status" className="text-sm text-zinc-500">Calculating route…</p>}
        {error && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-red-600">{error}</p>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination.address)}`}
              target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
              Open directions in Google Maps instead
            </a>
          </div>
        )}
        {result && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-blue-700">{[result.duration, result.distance].filter(Boolean).join(' · ')}</p>
            {result.warnings.map(warning => <p key={warning} className="text-xs text-amber-700">{warning}</p>)}
            <ol className="space-y-3">
              {result.steps.map((step, index) => (
                <li key={index} className="flex gap-2 text-sm text-zinc-700">
                  <span className="font-semibold text-blue-600">{index + 1}.</span>
                  <span>{step.instructions}{step.distance && <span className="block text-xs text-zinc-400">{step.distance}</span>}</span>
                </li>
              ))}
            </ol>
            <p className="text-xs text-zinc-400">Route preview only; not live navigation. Map data © Google.</p>
          </div>
        )}
      </div>
    </div>
  );
}
