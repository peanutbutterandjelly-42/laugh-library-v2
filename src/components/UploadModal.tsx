"use client";

import { useEffect, useState } from "react";
import { Loader, Mic, Save, Upload, Video, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { decodeAudio } from "@/lib/audio";
import { containsOffensiveLanguage, nextLaughName, sha256Hex } from "@/lib/utils";
import { LAUGH_GIFS } from "@/data/gifs";
import AudioRecorder from "./AudioRecorder";
import AudioTrimmer from "./AudioTrimmer";
import GifSelector from "./GifSelector";
import PrivacyConsentModal from "./PrivacyConsentModal";
import LocationConsentModal, { type LocationData } from "./LocationConsentModal";
import { useSite } from "./SiteShell";

type Step = "options" | "record" | "processing" | "trim" | "privacy" | "location" | "details";

const TITLES: Partial<Record<Step, string>> = {
  options: "Upload a Laugh!",
  record: "Record Your Laugh",
  processing: "Upload a Laugh!",
  trim: "Trim Your Laugh",
  details: "Save Your Laugh",
};

const MAX_FILE_MB = 100;

type Props = {
  onClose: () => void;
};

export default function UploadModal({ onClose }: Props) {
  const { myLaughs, addMyLaugh } = useSite();
  const [step, setStep] = useState<Step>("options");
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [wav, setWav] = useState<{ blob: Blob; duration: number } | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [title, setTitle] = useState("");
  const [gif, setGif] = useState(LAUGH_GIFS[0]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const defaultTitle = nextLaughName(myLaughs.length);
  const busy = isSaving || step === "processing";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, busy]);

  async function loadAudio(blob: Blob) {
    setError(null);
    setStep("processing");
    try {
      setBuffer(await decodeAudio(blob));
      setStep("trim");
    } catch {
      setError("We couldn't read the audio in that file. Try a different file, or record your laugh instead.");
      setStep("options");
    }
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("audio/") && !file.type.startsWith("video/")) {
      setError("Please choose an audio or video file.");
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`That file is too big. Please choose one under ${MAX_FILE_MB} MB.`);
      return;
    }
    loadAudio(file);
  }

  async function save() {
    if (!wav) return;
    const finalTitle = title.trim() || defaultTitle;
    if (containsOffensiveLanguage(finalTitle)) {
      setError("Please keep titles friendly! Choose a different title for your laugh.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const id = crypto.randomUUID();
      const ownerToken = crypto.randomUUID();
      const fileName = `${id}.wav`;

      const { error: storageError } = await supabase.storage
        .from("laughs")
        .upload(fileName, wav.blob, { contentType: "audio/wav", upsert: false });
      if (storageError) throw storageError;

      const audioUrl = supabase.storage.from("laughs").getPublicUrl(fileName).data.publicUrl;
      const duration = Math.max(1, Math.round(wav.duration));
      const loc = isPublic ? location : null;

      const row = {
        id,
        audio_url: audioUrl,
        gif_url: gif,
        duration,
        title: finalTitle,
        is_public: isPublic,
        location_latitude: loc?.latitude ?? null,
        location_longitude: loc?.longitude ?? null,
        location_country: loc?.country ?? null,
      };
      let { error: dbError } = await supabase
        .from("laughs")
        .insert({ ...row, owner_token_hash: await sha256Hex(ownerToken) });
      // Database not yet updated with 002_ownership_and_admin.sql: save without ownership info
      if (dbError?.message.includes("owner_token_hash")) {
        ({ error: dbError } = await supabase.from("laughs").insert(row));
      }
      if (dbError) throw dbError;

      addMyLaugh({
        id,
        title: finalTitle,
        gif_url: gif,
        audio_url: audioUrl,
        duration,
        is_public: isPublic,
        created_at: new Date().toISOString(),
        owner_token: ownerToken,
      });
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
      setError(
        message.includes("owner_token_hash")
          ? "The database needs a quick update first: run supabase/migrations/002_ownership_and_admin.sql in the Supabase SQL Editor."
          : `Upload failed: ${message}`
      );
      setIsSaving(false);
    }
  }

  const isConsentStep = step === "privacy" || step === "location";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        className={`bg-white rounded-xl shadow-xl w-full max-h-[90vh] overflow-y-auto ${isConsentStep ? "max-w-md" : "max-w-2xl"}`}
        role="dialog"
        aria-modal="true"
      >
        {step === "privacy" && (
          <PrivacyConsentModal
            onConsent={(pub) => {
              setIsPublic(pub);
              setStep(pub ? "location" : "details");
            }}
            onDecline={() => {
              setIsPublic(false);
              setStep("details");
            }}
          />
        )}

        {step === "location" && (
          <LocationConsentModal
            onConsent={(loc) => {
              setLocation(loc);
              setStep("details");
            }}
            onSkip={() => {
              setLocation(null);
              setStep("details");
            }}
          />
        )}

        {!isConsentStep && (
          <>
            <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-20">
              <h2 className="text-xl">{TITLES[step]}</h2>
              <button onClick={onClose} disabled={busy} className="text-gray-500 hover:text-gray-700 disabled:opacity-40" aria-label="Close">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              {error && <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4">{error}</div>}

              {step === "options" && (
                <div className="space-y-4">
                  <button onClick={() => setStep("record")} className="w-full py-4 flex items-center justify-center gap-3 btn btn-primary">
                    <Mic className="h-5 w-5" />
                    Record a Laugh
                  </button>
                  <Divider />
                  <label className="w-full py-4 flex items-center justify-center gap-3 btn btn-outline cursor-pointer">
                    <Upload className="h-5 w-5" />
                    Upload Audio File
                    <input type="file" accept="audio/*" className="hidden" onChange={handleFile} />
                  </label>
                  <Divider />
                  <label className="w-full py-4 flex items-center justify-center gap-3 btn btn-outline cursor-pointer">
                    <Video className="h-5 w-5" />
                    Upload Video File
                    <input type="file" accept="video/*" className="hidden" onChange={handleFile} />
                  </label>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                    <strong>💡 Video Upload:</strong> Upload any video file and we&apos;ll automatically extract the audio
                    for your laugh library!
                  </div>
                </div>
              )}

              {step === "record" && <AudioRecorder onComplete={loadAudio} onCancel={() => setStep("options")} />}

              {step === "processing" && (
                <div className="bg-blue-100 border border-blue-300 p-4 rounded-md flex items-center gap-3">
                  <Loader className="h-5 w-5 text-blue-600 animate-spin" />
                  <div>
                    <p className="text-blue-700 font-medium text-sm">Processing your audio...</p>
                    <p className="text-blue-600 text-sm">This may take a moment for longer videos.</p>
                  </div>
                </div>
              )}

              {step === "trim" && buffer && (
                <AudioTrimmer
                  buffer={buffer}
                  onCancel={() => setStep("options")}
                  onComplete={(blob, duration) => {
                    setWav({ blob, duration });
                    setError(null);
                    setStep("privacy");
                  }}
                />
              )}

              {step === "details" && (
                <div className="space-y-6">
                  <div>
                    <label htmlFor="laugh-title" className="block text-sm font-medium text-gray-700 mb-1">
                      Title
                    </label>
                    <input
                      id="laugh-title"
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setError(null);
                      }}
                      placeholder={defaultTitle}
                      maxLength={80}
                      disabled={isSaving}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Leave blank to use: &quot;{defaultTitle}&quot;</p>
                  </div>

                  <GifSelector selected={gif} onSelect={setGif} />

                  <div className="flex justify-end gap-3">
                    <button onClick={() => setStep(isPublic ? "location" : "privacy")} disabled={isSaving} className="btn btn-outline">
                      Back
                    </button>
                    <button onClick={save} disabled={isSaving} className="btn btn-primary flex items-center gap-2">
                      {isSaving ? <Loader className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                      {isSaving ? "Saving..." : "Save My Laugh"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div className="relative">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-gray-300" />
      </div>
      <div className="relative flex justify-center text-sm">
        <span className="px-2 bg-white text-gray-500">or</span>
      </div>
    </div>
  );
}
