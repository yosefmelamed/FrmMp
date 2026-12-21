import type { DirectionsSummary } from './directions';

export default function DirectionsResult({ result, stopNames }: {
  result: DirectionsSummary;
  stopNames?: string[];
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-blue-700">{[result.duration, result.distance].filter(Boolean).join(' · ')}</p>
      {result.warnings.map((warning, index) => <p key={index} className="text-xs text-amber-700">{warning}</p>)}
      {result.legs.map((leg, legIndex) => (
        <div key={legIndex} className="space-y-2">
          {stopNames && (
            <div>
              <p className="text-xs font-semibold text-zinc-700">{stopNames[legIndex]} → {stopNames[legIndex + 1]}</p>
              <p className="text-xs text-zinc-400">{[leg.duration, leg.distance].filter(Boolean).join(' · ')}</p>
            </div>
          )}
          <ol className="space-y-3">
            {leg.steps.map((step, index) => (
              <li key={index} className="flex gap-2 text-sm text-zinc-700">
                <span className="font-semibold text-blue-600">{index + 1}.</span>
                <span>{step.instructions}{step.distance && <span className="block text-xs text-zinc-400">{step.distance}</span>}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <p className="text-xs text-zinc-400">Route preview only; not live navigation. Map data © Google.</p>
    </div>
  );
}
