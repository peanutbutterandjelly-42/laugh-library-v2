"use client";

import { Globe, Loader, Mic, Users } from "lucide-react";
import LaughCard from "./LaughCard";
import { useSite } from "./SiteShell";

export default function LaughGallery() {
  const { publicLaughs, loading, error, openUpload, isAdmin, adminRemoveLaugh } = useSite();

  return (
    <div className="relative overflow-hidden">
      {/* Organic flowing gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary-100 via-primary-50 to-accent-100">
        <div className="absolute inset-0 bg-gradient-to-tl from-primary-100/60 via-transparent to-secondary-200/40" />
        <div className="absolute inset-0 bg-gradient-to-tr from-accent-50/80 via-primary-100/30 to-secondary-100/50" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-secondary-200/30 to-transparent rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute top-1/3 right-0 w-80 h-80 bg-gradient-radial from-primary-200/40 to-transparent rounded-full blur-3xl translate-x-1/3" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-gradient-radial from-accent-200/35 to-transparent rounded-full blur-3xl translate-y-1/3" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-gradient-radial from-secondary-300/25 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative container mx-auto px-4 py-8 min-h-[320px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader className="h-12 w-12 text-primary-500 animate-spin mb-4" />
            <p className="text-lg text-gray-600">Loading laughs...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600 mb-2">Couldn&apos;t load laughs right now.</p>
            <p className="text-sm text-gray-500">{error}</p>
          </div>
        ) : publicLaughs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600 mb-4">No laughs yet!</p>
            <p className="text-gray-500 mb-6">Be the first to upload a laugh.</p>
            <button onClick={openUpload} className="btn btn-primary inline-flex items-center gap-2">
              <Mic className="h-5 w-5" />
              Record a Laugh
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
              <Globe className="h-5 w-5 text-green-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">🌍 Global Sharing Active!</p>
                <p className="text-xs text-green-700">
                  {publicLaughs.length} user-uploaded laugh{publicLaughs.length !== 1 ? "s" : ""} now visible to
                  everyone across all devices and sessions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-blue-600" />
              <h3 className="text-xl font-semibold text-gray-800">Community Laughs ({publicLaughs.length})</h3>
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Global</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {publicLaughs.map((laugh) => (
                <LaughCard key={laugh.id} laugh={laugh} onRemove={isAdmin ? () => adminRemoveLaugh(laugh.id) : undefined} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
