"use client";

import { useEffect, useMemo, useState } from "react";
import { Globe, Loader, MapPin, Smile } from "lucide-react";
import { MAP_HEIGHT, MAP_WIDTH, WORLD_LAND_PATH } from "@/data/worldMap";
import { projectToMap } from "@/lib/utils";
import { useSite } from "./SiteShell";
import SplitFlapCounter from "./SplitFlapCounter";

const REFRESH_MS = 20000;

type Pin = {
  key: string;
  x: number;
  y: number;
  country: string | null;
  titles: string[];
};

export default function MapView() {
  const { publicLaughs, loading, refreshPublicLaughs } = useSite();
  const [activePin, setActivePin] = useState<string | null>(null);

  // Check for new laughs while the map is open, so pins and the counter update live
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) refreshPublicLaughs();
    }, REFRESH_MS);
    const onVisible = () => {
      if (!document.hidden) refreshPublicLaughs();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refreshPublicLaughs]);

  const located = publicLaughs.filter((l) => l.location_latitude != null && l.location_longitude != null);

  // Laughs from the same (rounded) spot share one pin
  const pins = useMemo(() => {
    const byPlace = new Map<string, Pin>();
    for (const l of located) {
      const lat = Number(l.location_latitude);
      const lng = Number(l.location_longitude);
      const key = `${lat.toFixed(1)},${lng.toFixed(1)}`;
      const existing = byPlace.get(key);
      const title = l.title || "Untitled Laugh";
      if (existing) {
        existing.titles.push(title);
      } else {
        byPlace.set(key, { key, ...projectToMap(lat, lng), country: l.location_country, titles: [title] });
      }
    }
    return Array.from(byPlace.values());
  }, [located]);

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white py-16 px-4">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-center gap-10 md:gap-16">
          <div className="text-center md:text-left max-w-2xl">
            <div className="flex justify-center md:justify-start mb-6">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full">
                <Globe className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl mb-4">Global Laugh Map</h1>
            <p className="text-xl">
              Discover where joy comes from around the world. Each pin represents a moment of laughter shared with our
              community.
            </p>
          </div>
          <SplitFlapCounter value={loading ? null : located.length} label="Laughs on the map" />
        </div>
      </section>

      <section className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 py-12">
          {loading ? (
            <div className="flex flex-col items-center py-16">
              <Loader className="h-8 w-8 text-blue-500 animate-spin mb-2" />
              <p className="text-gray-600">Loading the world map...</p>
            </div>
          ) : located.length === 0 ? (
            <div className="max-w-2xl mx-auto text-center py-16 px-6 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/30 shadow-lg">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                <MapPin className="h-12 w-12 text-blue-500" />
              </div>
              <h3 className="text-2xl text-gray-800 mb-4">No laughs with location yet!</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                When people upload laughs and share their location, they&apos;ll appear as pins on this world map. Be
                the first to put your laugh on the map!
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto text-sm text-blue-800">
                <strong>Privacy Note:</strong> Only approximate location is shown on the map. No personal information
                or audio is shared in this section.
              </div>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto">
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
                <div
                  className="relative w-full"
                  style={{ background: "linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 50%, #81d4fa 100%)" }}
                  onClick={() => setActivePin(null)}
                >
                  <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="block w-full h-auto" aria-hidden="true">
                    <defs>
                      <filter id="landShadow">
                        <feDropShadow dx="1" dy="1" stdDeviation="1.5" floodOpacity="0.15" />
                      </filter>
                    </defs>
                    <path d={WORLD_LAND_PATH} fill="#6b9080" opacity={0.95} filter="url(#landShadow)" />
                  </svg>

                  {pins.map((pin, index) => {
                    const open = activePin === pin.key;
                    const nearTop = pin.y / MAP_HEIGHT < 0.25;
                    return (
                      <button
                        key={pin.key}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePin(open ? null : pin.key);
                        }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 group ${open ? "z-30" : "z-20 hover:z-30"}`}
                        style={{ left: `${(pin.x / MAP_WIDTH) * 100}%`, top: `${(pin.y / MAP_HEIGHT) * 100}%` }}
                        aria-label={`${pin.titles.length} laugh${pin.titles.length > 1 ? "s" : ""}${pin.country ? ` from ${pin.country}` : ""}`}
                      >
                        <div className="relative animate-bounce-in" style={{ animationDelay: `${index * 0.1}s` }}>
                          <div className="relative w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-red-400 to-red-600 rounded-full border-2 border-white shadow-lg group-hover:scale-125 transition-transform duration-300 flex items-center justify-center">
                            <span className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-60 group-hover:opacity-0" />
                            <Smile className="relative h-3 w-3 sm:h-4 sm:w-4 text-white" />
                            {pin.titles.length > 1 && (
                              <span className="absolute -top-2 -right-2 bg-secondary-400 text-gray-900 text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center border border-white">
                                {pin.titles.length}
                              </span>
                            )}
                          </div>

                          <div
                            className={`absolute left-1/2 -translate-x-1/2 ${nearTop ? "top-10" : "bottom-10"} bg-gray-900/95 text-white px-4 py-3 rounded-xl text-sm text-left whitespace-nowrap shadow-xl border border-white/10 pointer-events-none transition-opacity duration-300 ${
                              open ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            }`}
                          >
                            {pin.titles.slice(0, 3).map((t, i) => (
                              <div key={i} className="font-semibold text-yellow-300">{t}</div>
                            ))}
                            {pin.titles.length > 3 && (
                              <div className="text-xs text-yellow-200">and {pin.titles.length - 3} more</div>
                            )}
                            {pin.country && (
                              <div className="text-xs text-gray-300 mt-1 flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {pin.country}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
