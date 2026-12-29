'use client';

import { useMemo } from 'react';

export interface BhutanLocation {
  id: string;
  dzongkhag: string;
  region: string | null;
  location_type: string; // 'Thromde' | 'Satellite Town' | 'Gewog'
  name: string;
}

interface Props {
  labelPrefix: string;
  locations: BhutanLocation[];
  dzongkhag: string;
  gewog: string;
  village: string;
  onDzongkhagChange: (val: string) => void;
  onGewogChange: (val: string) => void;
  onVillageChange: (val: string) => void;
  required?: boolean;
}

export function BhutanLocationSelect({
  labelPrefix,
  locations,
  dzongkhag,
  gewog,
  village,
  onDzongkhagChange,
  onGewogChange,
  onVillageChange,
  required = false,
}: Props) {
  const dzongkhags = useMemo(
    () => Array.from(new Set(locations.map((l) => l.dzongkhag))).sort(),
    [locations]
  );

  const subLocations = useMemo(
    () => locations.filter((l) => l.dzongkhag === dzongkhag),
    [locations, dzongkhag]
  );

  const grouped = useMemo(() => {
    const groups: Record<string, BhutanLocation[]> = {
      Thromde: [],
      'Satellite Town': [],
      Gewog: [],
    };
    subLocations.forEach((loc) => {
      if (!groups[loc.location_type]) groups[loc.location_type] = [];
      groups[loc.location_type].push(loc);
    });
    return groups;
  }, [subLocations]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-700">
          {labelPrefix} Dzongkhag {required && '*'}
        </label>
        <select
          required={required}
          value={dzongkhag}
          onChange={(e) => {
            onDzongkhagChange(e.target.value);
            onGewogChange('');
          }}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-amber-600 focus:outline-none"
        >
          <option value="">Select Dzongkhag</option>
          {dzongkhags.map((dz) => (
            <option key={dz} value={dz}>
              {dz}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-700">
          {labelPrefix} Gewog / Thromde / Town {required && '*'}
        </label>
        <select
          required={required}
          disabled={!dzongkhag}
          value={gewog}
          onChange={(e) => onGewogChange(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 disabled:bg-zinc-100 focus:border-amber-600 focus:outline-none"
        >
          <option value="">
            {dzongkhag ? 'Select Location' : 'Choose Dzongkhag first'}
          </option>
          {Object.entries(grouped).map(([type, items]) =>
            items.length > 0 ? (
              <optgroup key={type} label={`${type}s`}>
                {items.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </optgroup>
            ) : null
          )}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-700">
          {labelPrefix} Village / Street
        </label>
        <input
          type="text"
          value={village}
          onChange={(e) => onVillageChange(e.target.value)}
          placeholder="e.g. Changzamtok"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-amber-600 focus:outline-none"
        />
      </div>
    </div>
  );
}
