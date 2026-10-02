"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Scissors } from "lucide-react";
import { renderTrimmedWav } from "@/lib/audio";
import { formatTimePrecise, MAX_LAUGH_SECONDS } from "@/lib/utils";

type Props = {
  buffer: AudioBuffer;
  onComplete: (wav: Blob, duration: number) => void;
  onCancel: () => void;
};

const MIN_LENGTH = 0.5;

export default function AudioTrimmer({ buffer, onComplete, onCancel }: Props) {
  const total = buffer.duration;
  const defaultEnd = Math.min(total, MAX_LAUGH_SECONDS);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(defaultEnd);
  const [playhead, setPlayhead] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const frameRef = useRef<number>(0);

  const trimmed = end - start;
  const tooLong = trimmed > MAX_LAUGH_SECONDS + 0.05;

  // Waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    const { width, height } = canvas;
    const data = buffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / width));
    const mid = height / 2;
    g.clearRect(0, 0, width, height);
    for (let x = 0; x < width; x++) {
      let peak = 0;
      for (let i = x * step; i < (x + 1) * step && i < data.length; i++) {
        const v = Math.abs(data[i]);
        if (v > peak) peak = v;
      }
      const t = (x / width) * total;
      g.fillStyle = t >= start && t <= end ? "#3b82f6" : "#cbd5e1";
      const h = Math.max(1, peak * mid * 0.95);
      g.fillRect(x, mid - h, 1, h * 2);
    }
  }, [buffer, total, start, end]);

  const stopPreview = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    if (sourceRef.current) {
      sourceRef.current.onended = null;
      try {
        sourceRef.current.stop();
      } catch {
        // already stopped
      }
      sourceRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      stopPreview();
      ctxRef.current?.close();
    };
  }, [stopPreview]);

  async function togglePreview() {
    if (isPlaying) {
      stopPreview();
      return;
    }
    if (!ctxRef.current) ctxRef.current = new AudioContext();
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") await ctx.resume();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    const startedAt = ctx.currentTime;
    source.start(0, start, trimmed);
    source.onended = () => {
      stopPreview();
      setPlayhead(start);
    };
    sourceRef.current = source;
    setIsPlaying(true);
    const tick = () => {
      setPlayhead(Math.min(end, start + (ctx.currentTime - startedAt)));
      frameRef.current = requestAnimationFrame(tick);
    };
    tick();
  }

  function changeStart(value: number) {
    stopPreview();
    const v = Math.min(value, end - MIN_LENGTH);
    setStart(Math.max(0, v));
    setPlayhead(Math.max(0, v));
  }

  function changeEnd(value: number) {
    stopPreview();
    setEnd(Math.max(value, start + MIN_LENGTH));
  }

  function reset() {
    stopPreview();
    setStart(0);
    setEnd(defaultEnd);
    setPlayhead(0);
  }

  async function finish(from: number, to: number) {
    stopPreview();
    setIsSaving(true);
    setError(null);
    try {
      const wav = await renderTrimmedWav(buffer, from, to);
      onComplete(wav, to - from);
    } catch {
      setError("Couldn't process this audio. Please try again.");
      setIsSaving(false);
    }
  }

  const pct = (t: number) => `${(t / total) * 100}%`;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center justify-center gap-2">
          <Scissors className="h-5 w-5 text-primary-500" />
          Trim Your Audio
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Drag the green and red markers to keep just the best part of your laugh
          {total > MAX_LAUGH_SECONDS ? ` (up to ${MAX_LAUGH_SECONDS} seconds)` : ""}.
        </p>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded-md">{error}</div>}

      <div className="bg-gray-50 rounded-xl p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <button onClick={togglePreview} disabled={isSaving} className="btn btn-primary flex items-center gap-2">
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            {isPlaying ? "Stop" : "Play Preview"}
          </button>
          <button onClick={reset} disabled={isSaving} className="btn btn-outline flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>

        <div className="text-center">
          <div className="text-3xl font-mono">
            {formatTimePrecise(Math.max(0, playhead - start))} / {formatTimePrecise(trimmed)}
          </div>
          <p className="text-sm text-gray-500">
            Playing trimmed section ({formatTimePrecise(start)} – {formatTimePrecise(end)})
          </p>
        </div>

        <div className="relative">
          <canvas ref={canvasRef} width={600} height={80} className="w-full h-20 rounded-lg bg-white border border-gray-200" />
          <div className="absolute top-0 bottom-0 w-0.5 bg-green-500" style={{ left: pct(start) }} />
          <div className="absolute top-0 bottom-0 w-0.5 bg-red-500" style={{ left: pct(end) }} />
          {isPlaying && <div className="absolute top-0 bottom-0 w-0.5 bg-gray-900" style={{ left: pct(playhead) }} />}
        </div>

        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="font-semibold text-green-700">▶ Start Time: {formatTimePrecise(start)}</span>
            <span className="text-gray-500">Trim from beginning</span>
          </div>
          <input
            type="range"
            min={0}
            max={total}
            step={0.05}
            value={start}
            onChange={(e) => changeStart(parseFloat(e.target.value))}
            className="trim-slider slider-start w-full"
            aria-label="Start time"
          />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="font-semibold text-red-700">■ End Time: {formatTimePrecise(end)}</span>
            <span className="text-gray-500">Trim from end</span>
          </div>
          <input
            type="range"
            min={0}
            max={total}
            step={0.05}
            value={end}
            onChange={(e) => changeEnd(parseFloat(e.target.value))}
            className="trim-slider slider-end w-full"
            aria-label="End time"
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
          <div className="flex justify-between text-blue-900">
            <span>
              <strong>Original:</strong> {formatTimePrecise(total)}
            </span>
            <span>
              <strong>Trimmed:</strong> {formatTimePrecise(trimmed)}
            </span>
          </div>
          <p className="text-blue-700 mt-1">
            Removing {formatTimePrecise(start)} from start and {formatTimePrecise(total - end)} from end
          </p>
          {tooLong && (
            <p className="text-red-600 mt-1">Laughs can be up to {MAX_LAUGH_SECONDS} seconds. Please trim a little more.</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <button onClick={onCancel} disabled={isSaving} className="btn btn-outline">
          Cancel
        </button>
        <div className="flex gap-3">
          <button onClick={() => finish(0, defaultEnd)} disabled={isSaving} className="btn btn-outline">
            Skip Trimming
          </button>
          <button
            onClick={() => finish(start, end)}
            disabled={isSaving || tooLong}
            className="btn btn-primary flex items-center gap-2"
          >
            <Scissors className="h-5 w-5" />
            {isSaving ? "Processing…" : "Apply Trim"}
          </button>
        </div>
      </div>
    </div>
  );
}
