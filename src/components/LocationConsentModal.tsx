"use client";

import { useState } from "react";

export type LocationData = {
  latitude: number;
  longitude: number;
  city: string | null;
  country: string | null;
};

type Props = {
  onChoice: (location: LocationData | null) => void;
};

export default function LocationConsentModal({ onChoice }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function shareLocation() {
    setLoading(true);
    setError(null);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
      );

      const { latitude, longitude } = position.coords;

      let city: string | null = null;
      let country: string | null = null;
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
        );
        const data = await res.json();
        city = data.address?.city || data.address?.town || data.address?.village || null;
        country = data.address?.country || null;
      } catch {
        // Reverse geocode failed — just use coordinates
      }

      onChoice({ latitude, longitude, city, country });
    } catch {
      setError("Could not get your location. You can skip this step.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <span className="text-4xl">📍</span>
        <h3 className="mt-2 text-lg font-semibold text-stone-800">
          Pin your laugh on the map?
        </h3>
        <p className="text-sm text-stone-500 mt-1">
          We only show your country — never your exact address.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
          {error}
        </div>
      )}

      <button
        onClick={shareLocation}
        disabled={loading}
        className="w-full p-4 rounded-xl border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-left group disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{loading ? "⏳" : "📍"}</span>
          <div>
            <p className="font-semibold text-stone-800 group-hover:text-blue-700">
              {loading ? "Getting location…" : "Yes, share my location"}
            </p>
            <p className="text-sm text-stone-500">
              Appear on the world map — country level only
            </p>
          </div>
        </div>
      </button>

      <button
        onClick={() => onChoice(null)}
        disabled={loading}
        className="w-full p-4 rounded-xl border-2 border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition-all text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🙈</span>
          <div>
            <p className="font-semibold text-stone-800">Skip</p>
            <p className="text-sm text-stone-500">
              Keep my laugh location-free
            </p>
          </div>
        </div>
      </button>
    </div>
  );
}
