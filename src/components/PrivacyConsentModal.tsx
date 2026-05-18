"use client";

type Props = {
  onChoice: (isPublic: boolean) => void;
};

export default function PrivacyConsentModal({ onChoice }: Props) {
  return (
    <div className="space-y-4">
      <div className="text-center">
        <span className="text-4xl">🔒</span>
        <h3 className="mt-2 text-lg font-semibold text-stone-800">
          Who can hear your laugh?
        </h3>
        <p className="text-sm text-stone-500 mt-1">
          Public laughs appear in the gallery and world map. Private laughs are
          only accessible via a direct link.
        </p>
      </div>

      <button
        onClick={() => onChoice(true)}
        className="w-full p-4 rounded-xl border-2 border-amber-200 hover:border-amber-500 hover:bg-amber-50 transition-all text-left group"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌍</span>
          <div>
            <p className="font-semibold text-stone-800 group-hover:text-amber-700">
              Public
            </p>
            <p className="text-sm text-stone-500">
              Share with the whole world — appears on map and gallery
            </p>
          </div>
        </div>
      </button>

      <button
        onClick={() => onChoice(false)}
        className="w-full p-4 rounded-xl border-2 border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition-all text-left group"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔐</span>
          <div>
            <p className="font-semibold text-stone-800">Private</p>
            <p className="text-sm text-stone-500">
              Only you (via direct link) can access it
            </p>
          </div>
        </div>
      </button>
    </div>
  );
}
