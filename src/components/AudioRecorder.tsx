"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, RefreshCw, Shield, StopCircle } from "lucide-react";
import { formatTime, MAX_LAUGH_SECONDS } from "@/lib/utils";

type Props = {
  onComplete: (blob: Blob) => void;
  onCancel: () => void;
};

export default function AudioRecorder({ onComplete, onCancel }: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPermissionHelp, setShowPermissionHelp] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") recorder.stop();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Recording stops by itself at the maximum laugh length
  useEffect(() => {
    if (isRecording && seconds >= MAX_LAUGH_SECONDS) stopRecording();
  }, [isRecording, seconds]); // eslint-disable-line react-hooks/exhaustive-deps

  async function startRecording() {
    setError(null);
    setShowPermissionHelp(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const recorded = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        setBlob(recorded);
        setPreviewUrl(URL.createObjectURL(recorded));
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch (err) {
      const denied = err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "SecurityError");
      setError(denied ? "Microphone access was blocked." : "Couldn't start recording. Is a microphone connected?");
      setShowPermissionHelp(denied);
    }
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current);
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    setIsRecording(false);
  }

  function reset() {
    setBlob(null);
    setPreviewUrl(null);
    setSeconds(0);
  }

  return (
    <div className="space-y-6">
      {error && <div className="bg-red-100 text-red-700 p-3 rounded-md">{error}</div>}

      {showPermissionHelp && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
          <Shield className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
          <div className="text-sm text-blue-800 space-y-2">
            <p className="font-medium text-blue-900">Need to allow microphone access?</p>
            <p>Click the microphone or lock icon in your browser&apos;s address bar and choose &quot;Allow&quot;.</p>
            <p>On a Mac, also check System Settings → Privacy &amp; Security → Microphone.</p>
            <p className="font-medium">Then click &quot;Start Recording&quot; again!</p>
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <div className="rounded-full bg-gray-100 p-6 relative">
          {isRecording && <div className="absolute inset-0 rounded-full animate-pulse-slow bg-red-100" />}
          <Mic className={`h-16 w-16 relative ${isRecording ? "text-red-500" : "text-gray-500"}`} />
        </div>
      </div>

      <div className="text-center">
        <div className="text-3xl font-mono mb-2">{formatTime(seconds)}</div>
        <p className="text-gray-500">
          {isRecording
            ? `Recording in progress... (up to ${MAX_LAUGH_SECONDS} seconds)`
            : blob
              ? "Recording complete"
              : "Ready to record"}
        </p>
      </div>

      <div className="flex justify-center gap-4">
        {!isRecording && !blob && (
          <button onClick={startRecording} className="btn btn-primary flex items-center gap-2">
            <Mic className="h-5 w-5" />
            Start Recording
          </button>
        )}
        {isRecording && (
          <button onClick={stopRecording} className="btn btn-secondary flex items-center gap-2">
            <StopCircle className="h-5 w-5" />
            Stop Recording
          </button>
        )}
        {blob && (
          <>
            <button onClick={reset} className="btn btn-outline flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Record Again
            </button>
            <button onClick={() => onComplete(blob)} className="btn btn-primary">
              Continue
            </button>
          </>
        )}
      </div>

      {previewUrl && <audio src={previewUrl} controls className="w-full" />}

      <div className="text-center">
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700 text-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}
