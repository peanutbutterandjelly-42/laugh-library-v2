"use client";

import { useEffect, useState } from "react";

// Each tile cycles through this sequence, like a station departure board
const SEQUENCE = [" ", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const STEP_MS = 180;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function FlapTile({ target }: { target: string }) {
  const [current, setCurrent] = useState(" ");
  const [previous, setPrevious] = useState(" ");
  const [flipCount, setFlipCount] = useState(0);

  useEffect(() => {
    if (current === target) return;
    if (prefersReducedMotion()) {
      setPrevious(target);
      setCurrent(target);
      return;
    }
    const timer = setTimeout(() => {
      const next = SEQUENCE[(SEQUENCE.indexOf(current) + 1) % SEQUENCE.length];
      setPrevious(current);
      setCurrent(next);
      setFlipCount((n) => n + 1);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [current, target]);

  const flipping = previous !== current;

  return (
    <div className="flap-tile" aria-hidden="true">
      {/* New character's top half, revealed as the old top folds down */}
      <div className="flap-half flap-top">
        <span>{current}</span>
      </div>
      {/* Old character's bottom half, covered as the new bottom unfolds */}
      <div className="flap-half flap-bottom">
        <span>{flipping ? previous : current}</span>
      </div>
      {flipping && (
        <>
          <div key={`t${flipCount}`} className="flap-half flap-top flap-fold-top">
            <span>{previous}</span>
          </div>
          <div
            key={`b${flipCount}`}
            className="flap-half flap-bottom flap-fold-bottom"
            onAnimationEnd={() => setPrevious(current)}
          >
            <span>{current}</span>
          </div>
        </>
      )}
    </div>
  );
}

type Props = {
  value: number | null; // null while loading: tiles stay blank
  label: string;
  minDigits?: number;
};

export default function SplitFlapCounter({ value, label, minDigits = 2 }: Props) {
  const text = value === null ? "" : String(value);
  const chars = text.padStart(Math.max(minDigits, text.length), " ").split("");

  return (
    <div className="relative pt-3 shrink-0">
      {/* Calendar binder rings */}
      <div className="absolute top-0 left-0 right-0 flex justify-around px-8 z-10" aria-hidden="true">
        <span className="w-3 h-7 rounded-full bg-gray-700 border-2 border-gray-500 shadow" />
        <span className="w-3 h-7 rounded-full bg-gray-700 border-2 border-gray-500 shadow" />
      </div>

      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden min-w-[200px]">
        <div className="bg-primary-600 text-white text-center text-sm font-bold tracking-wider uppercase px-6 pt-5 pb-2">
          {label}
        </div>
        <div className="px-6 py-5 flex flex-col items-center">
          <div className="flex gap-1.5" role="img" aria-label={value === null ? "Loading" : `${value} ${label}`}>
            {chars.map((ch, i) => (
              <FlapTile key={chars.length - i} target={ch} />
            ))}
          </div>
          <p className="text-gray-500 text-sm mt-3">and counting!</p>
        </div>
      </div>
    </div>
  );
}
