"use client";

import { useRef, useState } from "react";

type Props = {
  onRecordingComplete: (blob: Blob) => void;
  onFileUpload: (blob: Blob) => void;
};

type RecordingState = "idle" | "recording" | "done";

export default function AudioRecorder({ onRecordingComplete, onFileUpload }: Props) {
  const [state, setState] = useState<RecordingState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        onRecordingComplete(blob);
        setState("done");
      };

      recorder.start();
      setState("recording");
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone access denied. Please allow microphone access and try again.");
    }
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      setError("File must be under 20 MB.");
      return;
    }

    const blob = new Blob([file], { type: file.type });
    onFileUpload(blob);
    setState("done");
  }

  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
          {error}
        </div>
      )}

      {state === "idle" && (
        <>
          <button
            onClick={startRecording}
            className="w-full py-5 rounded-2xl border-2 border-dashed border-amber-300 hover:border-amber-500 hover:bg-amber-50 transition-all group flex flex-col items-center gap-2"
          >
            <span className="text-4xl group-hover:scale-110 transition-transform">🎙️</span>
            <span className="font-semibold text-stone-700">Record your laugh</span>
            <span className="text-sm text-stone-400">Click to start recording</span>
          </button>

          <div className="text-center text-stone-400 text-sm">— or —</div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-4 rounded-2xl border-2 border-dashed border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition-all flex flex-col items-center gap-2"
          >
            <span className="text-3xl">📁</span>
            <span className="font-medium text-stone-600">Upload audio or video file</span>
            <span className="text-xs text-stone-400">MP3, WAV, M4A, MP4, MOV · max 20 MB</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,video/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </>
      )}

      {state === "recording" && (
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="flex items-center gap-1 h-12">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="w-1.5 bg-red-500 rounded-full audio-bar"
                style={{
                  animationDelay: `${i * 70}ms`,
                  height: `${20 + Math.random() * 30}px`,
                }}
              />
            ))}
          </div>
          <div className="text-2xl font-mono font-bold text-red-600">
            {mins}:{secs}
          </div>
          <button
            onClick={stopRecording}
            className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-full shadow transition-all active:scale-95"
          >
            ⏹ Stop Recording
          </button>
        </div>
      )}

      {state === "done" && (
        <div className="flex flex-col items-center gap-3 py-6">
          <span className="text-4xl">✅</span>
          <p className="font-semibold text-stone-700">Audio captured!</p>
          <button
            onClick={() => {
              setState("idle");
              setSeconds(0);
            }}
            className="text-sm text-stone-400 hover:text-stone-600 underline"
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
