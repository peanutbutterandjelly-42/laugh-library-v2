"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { generateLaughName, containsOffensiveLanguage } from "@/lib/utils";
import AudioRecorder from "./AudioRecorder";
import AudioTrimmer from "./AudioTrimmer";
import GifSelector from "./GifSelector";
import PrivacyConsentModal from "./PrivacyConsentModal";
import LocationConsentModal, { type LocationData } from "./LocationConsentModal";
import type { GifOption } from "@/data/gifs";

type Step = "record" | "trim" | "details" | "privacy" | "location" | "uploading" | "done";

type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function UploadModal({ onClose, onSuccess }: Props) {
  const [step, setStep] = useState<Step>("record");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [trimDuration, setTrimDuration] = useState(0);
  const [title, setTitle] = useState("");
  const [titlePlaceholder] = useState(generateLaughName());
  const [selectedGif, setSelectedGif] = useState<GifOption | null>(null);
  const [isPublic, setIsPublic] = useState(true);
  const [location, setLocation] = useState<LocationData | null | undefined>(undefined);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  function handleRecordingReady(blob: Blob) {
    setAudioBlob(blob);
    setStep("trim");
  }

  function handleTrimComplete(start: number, end: number, dur: number) {
    setTrimStart(start);
    setTrimEnd(end);
    setTrimDuration(dur);
    setStep("details");
  }

  function handleDetailsContinue() {
    const effectiveTitle = title.trim() || titlePlaceholder;
    if (containsOffensiveLanguage(effectiveTitle)) {
      setTitleError("Please choose a different title.");
      return;
    }
    setTitleError(null);
    setStep("privacy");
  }

  function handlePrivacyChoice(pub: boolean) {
    setIsPublic(pub);
    setStep("location");
  }

  function handleLocationChoice(loc: LocationData | null) {
    setLocation(loc);
    uploadLaugh(loc);
  }

  async function uploadLaugh(loc: LocationData | null) {
    if (!audioBlob) return;
    setStep("uploading");
    setUploadError(null);

    try {
      const fileName = `laugh-${Date.now()}.webm`;
      const { error: storageError } = await supabase.storage
        .from("laughs")
        .upload(fileName, audioBlob, { contentType: audioBlob.type, upsert: false });

      if (storageError) throw storageError;

      const { data: urlData } = supabase.storage
        .from("laughs")
        .getPublicUrl(fileName);

      const effectiveTitle = title.trim() || titlePlaceholder;

      const { error: dbError } = await supabase.from("laughs").insert({
        audio_url: urlData.publicUrl,
        gif_url: selectedGif?.url ?? null,
        duration: Math.round(trimDuration),
        title: effectiveTitle,
        is_public: isPublic,
        location_latitude: loc?.latitude ?? null,
        location_longitude: loc?.longitude ?? null,
        location_city: loc?.city ?? null,
        location_country: loc?.country ?? null,
      });

      if (dbError) throw dbError;

      setStep("done");
    } catch (err) {
      const msg = err instanceof Error ? err.message : JSON.stringify(err);
      setUploadError(`Upload failed: ${msg}`);
      setStep("location");
    }
  }

  const STEPS: Step[] = ["record", "trim", "details", "privacy", "location"];
  const stepIndex = STEPS.indexOf(step);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <h2 className="text-lg font-bold text-stone-800">Share Your Laugh</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center text-stone-400 hover:text-stone-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {stepIndex >= 0 && (
          <div className="flex gap-1 px-5 pt-3">
            {STEPS.map((s, i) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-all ${
                  i <= stepIndex ? "bg-amber-400" : "bg-stone-100"
                }`}
              />
            ))}
          </div>
        )}

        <div className="p-5">
          {step === "record" && (
            <AudioRecorder
              onRecordingComplete={handleRecordingReady}
              onFileUpload={handleRecordingReady}
            />
          )}

          {step === "trim" && audioBlob && (
            <AudioTrimmer
              audioBlob={audioBlob}
              onTrimComplete={handleTrimComplete}
            />
          )}

          {step === "details" && (
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-stone-700 block mb-1.5">
                  Name your laugh
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setTitleError(null);
                  }}
                  placeholder={titlePlaceholder}
                  maxLength={80}
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                {titleError && (
                  <p className="mt-1 text-xs text-red-600">{titleError}</p>
                )}
                <p className="mt-1 text-xs text-stone-400">
                  Leave blank to use: &ldquo;{titlePlaceholder}&rdquo;
                </p>
              </div>

              <GifSelector selected={selectedGif} onSelect={setSelectedGif} />

              <button
                onClick={handleDetailsContinue}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition-all active:scale-95"
              >
                Continue →
              </button>
            </div>
          )}

          {step === "privacy" && (
            <PrivacyConsentModal onChoice={handlePrivacyChoice} />
          )}

          {step === "location" && (
            <div className="space-y-4">
              {uploadError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
                  {uploadError}
                </div>
              )}
              <LocationConsentModal onChoice={handleLocationChoice} />
            </div>
          )}

          {step === "uploading" && (
            <div className="flex flex-col items-center gap-4 py-10">
              <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-stone-600 font-medium">Uploading your laugh…</p>
              <p className="text-sm text-stone-400">Spreading joy to the world 🌍</p>
            </div>
          )}

          {step === "done" && (
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <span className="text-6xl">🎉</span>
              <h3 className="text-xl font-bold text-stone-800">
                Your laugh is live!
              </h3>
              <p className="text-stone-500 text-sm max-w-xs">
                {isPublic
                  ? "Your laugh is now in the gallery and on the world map. Thanks for spreading joy!"
                  : "Your laugh has been saved privately."}
              </p>
              <button
                onClick={() => {
                  onSuccess();
                  onClose();
                }}
                className="mt-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition-all active:scale-95"
              >
                Back to the Library
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
