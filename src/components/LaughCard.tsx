"use client";

import { useRef, useState } from "react";
import type { Laugh } from "@/lib/supabase";
import { formatDuration, formatRelativeTime } from "@/lib/utils";
import Image from "next/image";

type Props = {
  laugh: Laugh;
};

export default function LaughCard({ laugh }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  }

  function handleTimeUpdate() {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    setProgress((audio.currentTime / audio.duration) * 100);
  }

  function handleEnded() {
    setIsPlaying(false);
    setProgress(0);
  }

  function handleSeek(e: React.MouseEvent<HTMLDivElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audio.currentTime = ratio * audio.duration;
  }

  const location = laugh.location_country
    ? laugh.location_city
      ? `${laugh.location_city}, ${laugh.location_country}`
      : laugh.location_country
    : null;

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-amber-100 flex flex-col">
      {laugh.gif_url && (
        <div className="relative h-40 bg-gradient-to-br from-purple-500 to-blue-500 overflow-hidden">
          <Image
            src={laugh.gif_url}
            alt="Laugh GIF"
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="font-semibold text-stone-800 text-base leading-tight">
            {laugh.title || "Anonymous Laugh"}
          </h3>
          <div className="flex items-center gap-3 mt-1 text-xs text-stone-400">
            {location && (
              <span className="flex items-center gap-1">
                <span>📍</span>
                {location}
              </span>
            )}
            <span>{formatRelativeTime(laugh.created_at)}</span>
            {laugh.duration && (
              <span>{formatDuration(laugh.duration)}</span>
            )}
          </div>
        </div>

        <div className="mt-auto">
          <div
            className="h-2 bg-amber-100 rounded-full cursor-pointer mb-3"
            onClick={handleSeek}
          >
            <div
              className="h-full bg-amber-400 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            onClick={togglePlay}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-semibold rounded-xl transition-all text-sm"
          >
            <span className="text-lg">{isPlaying ? "⏸" : "▶️"}</span>
            {isPlaying ? "Pause" : "Play Laugh"}
          </button>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={laugh.audio_url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="none"
      />
    </div>
  );
}
