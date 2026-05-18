"use client";

import { useEffect, useState } from "react";
import { supabase, type Laugh } from "@/lib/supabase";
import { latLngToSvgPoint } from "@/lib/utils";

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 507;

type TooltipData = {
  x: number;
  y: number;
  laugh: Laugh;
};

export default function MapView() {
  const [laughs, setLaughs] = useState<Laugh[]>([]);
  const [loading, setLoading] = useState(true);
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);

  useEffect(() => {
    async function fetchLaughs() {
      const { data } = await supabase
        .from("laughs")
        .select("*")
        .eq("is_public", true)
        .eq("moderation_status", "active")
        .is("deleted_at", null)
        .eq("deleted_by_user", false)
        .not("location_latitude", "is", null)
        .not("location_longitude", "is", null);

      setLaughs((data as Laugh[]) ?? []);
      setLoading(false);
    }
    fetchLaughs();
  }, []);

  const pins = laughs
    .filter((l) => l.location_latitude != null && l.location_longitude != null)
    .map((l) => ({
      laugh: l,
      ...latLngToSvgPoint(l.location_latitude!, l.location_longitude!, MAP_WIDTH, MAP_HEIGHT),
    }));

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-stone-800">Laughs Around the World</h2>
        <p className="text-stone-500 text-sm mt-1">
          {loading ? "Loading…" : `${pins.length} laugh${pins.length !== 1 ? "s" : ""} pinned worldwide`}
        </p>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-amber-200 bg-sky-100 shadow-md">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="w-full h-auto"
          onClick={() => setTooltip(null)}
        >
          {/* Ocean background */}
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#bae6fd" />

          {/* World map SVG paths — simplified Mercator continents */}
          <WorldMapPaths />

          {/* Laugh pins */}
          {pins.map(({ laugh, x, y }) => (
            <g
              key={laugh.id}
              transform={`translate(${x}, ${y})`}
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setTooltip({ x, y, laugh });
              }}
            >
              {/* Pulse ring */}
              <circle r={12} fill="#f59e0b" opacity={0.3} className="pin-pulse" />
              {/* Pin body */}
              <circle r={6} fill="#f59e0b" stroke="#fff" strokeWidth={1.5} />
              {/* Smiley */}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={7}
                style={{ userSelect: "none" }}
              >
                😂
              </text>
            </g>
          ))}
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="absolute pointer-events-none bg-white rounded-xl shadow-lg border border-amber-200 px-3 py-2 text-sm max-w-[180px] z-10"
            style={{
              left: `${(tooltip.x / MAP_WIDTH) * 100}%`,
              top: `${(tooltip.y / MAP_HEIGHT) * 100}%`,
              transform: "translate(-50%, -120%)",
            }}
          >
            <p className="font-semibold text-stone-800 truncate">
              {tooltip.laugh.title || "Anonymous Laugh"}
            </p>
            {tooltip.laugh.location_country && (
              <p className="text-stone-500 text-xs flex items-center gap-1">
                📍 {tooltip.laugh.location_country}
              </p>
            )}
            <p className="text-stone-400 text-xs mt-0.5">Spreading joy from here!</p>
          </div>
        )}
      </div>

      {pins.length === 0 && !loading && (
        <div className="text-center text-stone-500 py-6">
          <p className="text-3xl mb-2">🗺️</p>
          <p>No laughs on the map yet. Be the first to pin yours!</p>
        </div>
      )}
    </div>
  );
}

function WorldMapPaths() {
  return (
    <g fill="#86efac" stroke="#4ade80" strokeWidth={0.5}>
      {/* North America */}
      <path d="M 80 80 L 240 75 L 260 100 L 270 150 L 250 200 L 220 250 L 190 280 L 160 260 L 130 230 L 100 200 L 80 160 L 70 120 Z" />
      {/* Central America */}
      <path d="M 190 280 L 210 300 L 200 320 L 185 310 L 175 290 Z" />
      {/* South America */}
      <path d="M 200 330 L 240 310 L 280 330 L 300 380 L 290 430 L 260 470 L 230 480 L 200 460 L 185 420 L 190 380 Z" />
      {/* Europe */}
      <path d="M 440 60 L 520 55 L 540 80 L 530 110 L 510 130 L 480 120 L 460 100 L 440 90 Z" />
      {/* Scandinavia */}
      <path d="M 460 30 L 490 20 L 510 40 L 500 60 L 470 65 L 455 50 Z" />
      {/* Africa */}
      <path d="M 440 150 L 540 140 L 570 170 L 580 240 L 570 320 L 540 380 L 500 400 L 460 390 L 430 350 L 420 280 L 415 210 L 430 180 Z" />
      {/* Asia */}
      <path d="M 530 50 L 750 40 L 820 80 L 840 130 L 810 170 L 750 190 L 700 200 L 650 210 L 600 200 L 560 180 L 540 150 L 530 110 Z" />
      {/* Middle East */}
      <path d="M 540 160 L 600 150 L 620 180 L 610 220 L 580 230 L 550 210 Z" />
      {/* South Asia */}
      <path d="M 620 190 L 680 180 L 700 220 L 690 270 L 660 290 L 630 270 L 615 240 Z" />
      {/* Southeast Asia */}
      <path d="M 700 200 L 780 190 L 800 220 L 790 260 L 760 270 L 730 250 L 710 230 Z" />
      {/* East Asia */}
      <path d="M 750 80 L 840 70 L 870 100 L 870 150 L 840 180 L 800 180 L 770 160 L 750 130 Z" />
      {/* Japan */}
      <path d="M 860 100 L 880 90 L 890 110 L 875 130 L 860 120 Z" />
      {/* Australia */}
      <path d="M 740 320 L 840 310 L 880 350 L 880 410 L 850 440 L 800 450 L 750 430 L 720 390 L 720 350 Z" />
      {/* New Zealand */}
      <path d="M 900 400 L 915 390 L 925 410 L 910 425 Z" />
      {/* Greenland */}
      <path d="M 290 20 L 360 15 L 380 40 L 360 65 L 310 70 L 285 50 Z" />
      {/* UK & Ireland */}
      <path d="M 430 65 L 450 60 L 455 80 L 440 90 L 428 78 Z" />
    </g>
  );
}
