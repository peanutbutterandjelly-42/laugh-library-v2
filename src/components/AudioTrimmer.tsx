"use client";

import { useEffect, useRef, useState } from "react";
import { formatDuration } from "@/lib/utils";

type Props = {
  audioBlob: Blob;
  onTrimComplete: (start: number, end: number, duration: number) => void;
};

const MAX_DURATION = 30;

export default function AudioTrimmer({ audioBlob, onTrimComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioUrl = useRef<string>("");

  useEffect(() => {
    audioUrl.current = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl.current);
    audioRef.current = audio;

    audio.addEventListener("loadedmetadata", () => {
      const d = Math.min(audio.duration, MAX_DURATION);
      setDuration(d);
      setEndTime(d);
      drawWaveform();
    });

    audio.addEventListener("timeupdate", () => {
      setCurrentTime(audio.currentTime);
      if (audio.currentTime >= endTime) {
        audio.pause();
        audio.currentTime = startTime;
        setIsPlaying(false);
      }
    });

    audio.addEventListener("ended", () => setIsPlaying(false));

    return () => {
      URL.revokeObjectURL(audioUrl.current);
      audio.pause();
    };
  }, [audioBlob]); // eslint-disable-line react-hooks/exhaustive-deps

  async function drawWaveform() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const audioCtx = new AudioContext();
      const decoded = await audioCtx.decodeAudioData(arrayBuffer);
      const data = decoded.getChannelData(0);
      const step = Math.ceil(data.length / canvas.width);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const mid = canvas.height / 2;
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let i = 0; i < canvas.width; i++) {
        let max = 0;
        for (let j = i * step; j < (i + 1) * step; j++) {
          if (Math.abs(data[j]) > max) max = Math.abs(data[j]);
        }
        const h = max * mid * 0.9;
        ctx.moveTo(i, mid - h);
        ctx.lineTo(i, mid + h);
      }
      ctx.stroke();
      audioCtx.close();
    } catch {
      // If decoding fails just show a flat line
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.currentTime = startTime;
      audio.play();
      setIsPlaying(true);
    }
  }

  function handleStartChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = parseFloat(e.target.value);
    if (val < endTime - 1) {
      setStartTime(val);
      if (audioRef.current) audioRef.current.currentTime = val;
    }
  }

  function handleEndChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = parseFloat(e.target.value);
    if (val > startTime + 1) {
      setEndTime(val);
    }
  }

  function handleConfirm() {
    onTrimComplete(startTime, endTime, endTime - startTime);
  }

  const trimmedDuration = endTime - startTime;

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-500 text-center">
        Trim your laugh to the best {MAX_DURATION} seconds
      </p>

      <canvas
        ref={canvasRef}
        width={400}
        height={80}
        className="w-full rounded-xl overflow-hidden border border-amber-200"
      />

      <div className="relative h-2 bg-amber-100 rounded-full">
        <div
          className="absolute h-full bg-amber-400 rounded-full"
          style={{
            left: `${(startTime / duration) * 100}%`,
            width: `${((endTime - startTime) / duration) * 100}%`,
          }}
        />
        {duration > 0 && (
          <div
            className="absolute h-full w-0.5 bg-red-500"
            style={{ left: `${(currentTime / duration) * 100}%` }}
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-stone-500 block mb-1">
            Start: {formatDuration(startTime)}
          </label>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={startTime}
            onChange={handleStartChange}
            className="w-full accent-amber-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-stone-500 block mb-1">
            End: {formatDuration(endTime)}
          </label>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={endTime}
            onChange={handleEndChange}
            className="w-full accent-amber-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={togglePlay}
          className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-800 font-medium rounded-xl transition-all text-sm"
        >
          {isPlaying ? "⏸ Pause" : "▶️ Preview trim"}
        </button>
        <span className="text-sm text-stone-500">
          Duration: <strong>{formatDuration(trimmedDuration)}</strong>
        </span>
      </div>

      <button
        onClick={handleConfirm}
        className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition-all active:scale-95"
      >
        Looks good →
      </button>
    </div>
  );
}
