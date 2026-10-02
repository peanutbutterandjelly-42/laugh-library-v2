"use client";

import { useEffect, useRef } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { LAUGH_GIFS } from "@/data/gifs";

type Props = {
  selected: string;
  onSelect: (gif: string) => void;
};

export default function GifSelector({ selected, onSelect }: Props) {
  const index = Math.max(0, LAUGH_GIFS.indexOf(selected));
  const touchStartX = useRef<number | null>(null);

  const go = (i: number) => onSelect(LAUGH_GIFS[(i + LAUGH_GIFS.length) % LAUGH_GIFS.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "ArrowRight") go(index + 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }); // re-bind each render so `index` is current

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 p-4 sm:p-6 rounded-lg">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">🎨 Choose Your Laugh Animation!</h3>
        <p className="text-sm text-gray-600">Swipe, click, or use arrow keys to select the perfect animation for your laugh</p>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => go(index - 1)}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 rounded-full p-2 shadow-lg hover:bg-white transition-colors"
          aria-label="Previous animation"
        >
          <ChevronLeft className="h-5 w-5 text-gray-700" />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 rounded-full p-2 shadow-lg hover:bg-white transition-colors"
          aria-label="Next animation"
        >
          <ChevronRight className="h-5 w-5 text-gray-700" />
        </button>

        <div
          className="overflow-hidden rounded-xl bg-white/50"
          onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = touchStartX.current - e.changedTouches[0].clientX;
            if (Math.abs(delta) > 50) go(delta > 0 ? index + 1 : index - 1);
            touchStartX.current = null;
          }}
        >
          <div className="flex transition-transform duration-300 ease-in-out" style={{ transform: `translateX(-${index * 100}%)` }}>
            {LAUGH_GIFS.map((gif, i) => (
              <div key={gif} className="w-full shrink-0 flex flex-col items-center p-6">
                <div className={`relative w-32 h-32 mb-4 transition-all duration-300 ${i === index ? "scale-110 drop-shadow-lg" : "scale-95 opacity-70"}`}>
                  <div className="w-full h-full bg-white rounded-xl border-2 border-gray-200 flex items-center justify-center overflow-hidden shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={gif} alt={`Laugh animation ${i + 1}`} className="w-full h-full object-contain" loading={Math.abs(i - index) > 1 ? "lazy" : "eager"} />
                  </div>
                  {i === index && (
                    <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1 shadow-lg animate-bounce">
                      <Check className="h-4 w-4" />
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium text-gray-800 mb-1">Animation {i + 1}</p>
                <p className="text-xs text-gray-600">{i === index ? "Selected" : "Tap to select"}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center mt-4 gap-2 overflow-x-auto pb-2 px-1">
          {LAUGH_GIFS.map((gif, i) => (
            <button
              key={gif}
              type="button"
              onClick={() => go(i)}
              className={`shrink-0 w-12 h-12 rounded-lg border-2 overflow-hidden transition-all duration-200 bg-white ${
                i === index ? "border-purple-500 ring-2 ring-purple-200 scale-110" : "border-gray-300 hover:border-purple-300 hover:scale-105"
              }`}
              aria-label={`Choose animation ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={gif} alt="" className="w-full h-full object-contain" />
            </button>
          ))}
        </div>

        <div className="flex justify-center mt-3 gap-1">
          {LAUGH_GIFS.map((gif, i) => (
            <button
              key={gif}
              type="button"
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all duration-200 ${i === index ? "bg-purple-500 w-6" : "bg-gray-300 hover:bg-purple-300 w-2"}`}
              aria-label={`Go to animation ${i + 1}`}
            />
          ))}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-gray-500">
        💡 <strong>Desktop:</strong> Use ← → arrow keys, click arrows, or thumbnails • <strong>Mobile:</strong> Swipe left/right
      </p>
    </div>
  );
}
