"use client";

import { useState } from "react";
import Image from "next/image";
import { LAUGH_GIFS, type GifOption } from "@/data/gifs";

type Props = {
  selected: GifOption | null;
  onSelect: (gif: GifOption) => void;
};

export default function GifSelector({ selected, onSelect }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  function prev() {
    setCurrentIndex((i) => (i - 1 + LAUGH_GIFS.length) % LAUGH_GIFS.length);
  }

  function next() {
    setCurrentIndex((i) => (i + 1) % LAUGH_GIFS.length);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
    if (e.key === "Enter" || e.key === " ") onSelect(LAUGH_GIFS[currentIndex]);
  }

  function handleTouchStart(e: React.TouchEvent) {
    setTouchStart(e.touches[0].clientX);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStart === null) return;
    const delta = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) {
      delta > 0 ? next() : prev();
    }
    setTouchStart(null);
  }

  const current = LAUGH_GIFS[currentIndex];

  return (
    <div
      className="rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 p-4"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <p className="text-white text-sm font-medium text-center mb-3">
        Choose a GIF for your laugh
      </p>

      <div
        className="relative flex items-center justify-center"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          onClick={prev}
          className="absolute left-0 z-10 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
          aria-label="Previous GIF"
        >
          ‹
        </button>

        <div className="relative w-36 h-36 rounded-xl overflow-hidden shadow-lg">
          <Image
            src={current.url}
            alt={current.label}
            fill
            className="object-cover"
            unoptimized
          />
          {selected?.id === current.id && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <span className="text-3xl animate-bounce-slow">✓</span>
            </div>
          )}
        </div>

        <button
          onClick={next}
          className="absolute right-0 z-10 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
          aria-label="Next GIF"
        >
          ›
        </button>
      </div>

      <p className="text-white/80 text-xs text-center mt-2">{current.label}</p>

      <button
        onClick={() => onSelect(current)}
        className={`mt-3 w-full py-2 rounded-xl font-semibold text-sm transition-all active:scale-95 ${
          selected?.id === current.id
            ? "bg-green-400 text-white"
            : "bg-white text-purple-700 hover:bg-purple-50"
        }`}
      >
        {selected?.id === current.id ? "✓ Selected" : "Select this GIF"}
      </button>

      <div className="flex justify-center gap-1 mt-3">
        {LAUGH_GIFS.map((gif, i) => (
          <button
            key={gif.id}
            onClick={() => setCurrentIndex(i)}
            className={`w-1.5 h-1.5 rounded-full transition-all ${
              i === currentIndex ? "bg-white scale-125" : "bg-white/40"
            }`}
            aria-label={`Go to ${gif.label}`}
          />
        ))}
      </div>

      <p className="text-white/50 text-xs text-center mt-2">
        ← → arrow keys or swipe
      </p>
    </div>
  );
}
