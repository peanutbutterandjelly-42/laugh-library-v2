"use client";

import { useEffect, useRef, useState } from "react";
import { Globe, MoreVertical, Pause, Play, ShieldX, Trash2, Volume2 } from "lucide-react";
import { isLargeGif, resolveGif } from "@/data/gifs";
import { formatTime } from "@/lib/utils";

export type CardLaugh = {
  id: string;
  title: string | null;
  gif_url: string | null;
  audio_url: string;
  duration: number | null;
  created_at: string;
  is_public?: boolean;
};

type Props = {
  laugh: CardLaugh;
  showPublicBadge?: boolean;
  onMakePublic?: () => Promise<void>;
  onDelete?: () => Promise<void>; // uploader, private laughs only
  onRemove?: () => Promise<void>; // site owner, any laugh
};

// Only one laugh plays at a time
let activeAudio: HTMLAudioElement | null = null;

export default function LaughCard({ laugh, showPublicBadge, onMakePublic, onDelete, onRemove }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(laugh.duration ?? 0);
  const [hasError, setHasError] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [confirm, setConfirm] = useState<"delete" | "remove" | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const gif = resolveGif(laugh.gif_url);
  const large = isLargeGif(gif);
  const canMakePublic = !!onMakePublic && !laugh.is_public;
  const canDelete = !!onDelete && !laugh.is_public;
  const hasMenu = canMakePublic || canDelete || !!onRemove;
  const confirmAction = confirm === "delete" ? onDelete : confirm === "remove" ? onRemove : undefined;

  // Smooth progress while playing
  useEffect(() => {
    if (!isPlaying) return;
    let frame: number;
    const tick = () => {
      if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  useEffect(() => {
    if (!showMenu) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [showMenu]);

  async function togglePlay() {
    const audio = audioRef.current;
    if (!audio || hasError) return;
    if (isPlaying) {
      audio.pause();
      return;
    }
    if (activeAudio && activeAudio !== audio) activeAudio.pause();
    activeAudio = audio;
    try {
      await audio.play();
    } catch {
      setHasError(true);
    }
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    const t = parseFloat(e.target.value);
    audio.currentTime = t;
    setCurrentTime(t);
  }

  async function runAction(action: () => Promise<void>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      setShowMenu(false);
      setConfirm(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:bg-white/95 group border border-white/20 relative">
      {hasMenu && (
        <div
          ref={menuRef}
          className={`absolute top-3 right-3 z-20 transition-opacity duration-200 ${
            showMenu ? "opacity-100" : "sm:opacity-0 sm:group-hover:opacity-100"
          }`}
        >
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-colors"
            aria-label="More options"
          >
            <MoreVertical className="h-4 w-4 text-gray-600" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-1 min-w-[160px] z-30">
              {canMakePublic && onMakePublic && (
                <button
                  onClick={() => runAction(onMakePublic)}
                  disabled={busy}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 disabled:opacity-50"
                >
                  <Globe className="h-4 w-4 text-blue-500" />
                  Make it Public!
                </button>
              )}
              {canDelete && (
                <button
                  onClick={() => setConfirm("delete")}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              )}
              {onRemove && (
                <button
                  onClick={() => setConfirm("remove")}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <ShieldX className="h-4 w-4" />
                  Remove from site
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {confirm && confirmAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {confirm === "delete" ? "Delete this laugh?" : "Remove this laugh from the site?"}
            </h3>
            <p className="text-gray-600 mb-4">
              {confirm === "delete"
                ? "This can't be undone. Your laugh will be removed from your collection."
                : `"${laugh.title || "Untitled Laugh"}" will disappear from the gallery and map for everyone. You can bring it back later in the Supabase Table Editor.`}
            </p>
            {actionError && <p className="text-sm text-red-600 mb-3">{actionError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setConfirm(null)} disabled={busy} className="flex-1 btn btn-outline">
                Cancel
              </button>
              <button
                onClick={() => runAction(confirmAction)}
                disabled={busy}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50"
              >
                {busy ? "Working…" : confirm === "delete" ? "Delete" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative overflow-hidden h-48 bg-gradient-to-br from-secondary-100/50 to-accent-100/50">
        {showPublicBadge && laugh.is_public && (
          <div className="absolute top-3 left-3 z-10 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
            <Globe className="h-3 w-3" />
            Public
          </div>
        )}

        <div
          className={`mx-auto transition-all duration-300 group-hover:scale-110 group-hover:brightness-110 ${
            large ? "w-40 h-40 mt-4" : "w-32 h-32 mt-8"
          } ${isPlaying ? "animate-bounce-slow" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={gif}
            alt="Laughing face"
            className="w-full h-full object-contain rounded-lg group-hover:drop-shadow-lg"
            style={large ? { transform: "scale(1.22)" } : undefined}
          />
        </div>

        <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={togglePlay}
            className="bg-white/95 backdrop-blur-sm rounded-full p-3 transition-all duration-300 hover:scale-110 shadow-lg"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="h-8 w-8 text-primary-500" /> : <Play className="h-8 w-8 text-primary-500" />}
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="font-semibold text-lg truncate">{laugh.title || "Untitled Laugh"}</h3>
          <Volume2 className="h-5 w-5 text-primary-500 shrink-0" />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={togglePlay}
            disabled={hasError}
            className="text-primary-600 hover:text-primary-800 transition-colors disabled:text-gray-300"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.01}
            value={currentTime}
            onChange={handleSeek}
            disabled={hasError}
            className="audio-progress flex-grow min-w-0"
            aria-label="Seek"
          />
          <span className="text-xs text-gray-500 min-w-[64px] text-right">
            {formatTime(currentTime)}/{formatTime(duration)}
          </span>
        </div>

        <p className="text-sm text-gray-500 mt-2">
          Added {new Date(laugh.created_at).toLocaleDateString()}
          {hasError && <span className="text-amber-600 ml-2">(Audio unavailable)</span>}
        </p>
        {actionError && !confirm && <p className="text-xs text-red-600 mt-1">{actionError}</p>}
      </div>

      <audio
        ref={audioRef}
        src={laugh.audio_url}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onError={() => setHasError(true)}
        className="hidden"
      />
    </div>
  );
}
