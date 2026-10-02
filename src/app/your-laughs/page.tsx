"use client";

import { Heart, Mic, Upload, User } from "lucide-react";
import LaughCard from "@/components/LaughCard";
import { useSite } from "@/components/SiteShell";
import { GMAIL_COMPOSE_URL } from "@/components/Footer";

export default function YourLaughsPage() {
  const { myLaughs, openUpload, makeMyLaughPublic, deleteMyLaugh, isAdmin, adminRemoveLaugh } = useSite();

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 text-white py-16 px-4">
        <div className="container mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full">
              <User className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl mb-4">Your Laughs!</h1>
          <p className="text-xl max-w-2xl mx-auto mb-8">
            Your personal collection of joy. Every laugh tells a story, and these are yours to treasure.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={openUpload}
              className="bg-white text-primary-600 hover:bg-gray-50 px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors"
            >
              <Mic className="h-5 w-5" />
              Record New Laugh
            </button>
            <div className="flex items-center gap-2 text-white/80">
              <Heart className="h-5 w-5" />
              <span>
                {myLaughs.length} laugh{myLaughs.length !== 1 ? "s" : ""} saved
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-secondary-50 to-accent-50">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 w-40 h-40 bg-gradient-radial from-primary-200/60 to-transparent rounded-full blur-3xl" />
          <div className="absolute top-40 right-32 w-32 h-32 bg-gradient-radial from-secondary-200/60 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-32 left-1/3 w-36 h-36 bg-gradient-radial from-accent-200/60 to-transparent rounded-full blur-3xl" />
        </div>

        <div className="relative container mx-auto px-4 py-12">
          {myLaughs.length === 0 ? (
            <div className="max-w-2xl mx-auto text-center py-16 px-6 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/30 shadow-lg">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full flex items-center justify-center">
                <Mic className="h-12 w-12 text-primary-500" />
              </div>
              <h3 className="text-2xl text-gray-800 mb-4">Your laugh collection awaits!</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                This is your personal space to capture and preserve the moments that make you smile. Start building
                your collection of joy today.
              </p>
              <button onClick={openUpload} className="btn btn-primary text-lg px-8 py-3 inline-flex items-center gap-3">
                <Mic className="h-6 w-6" />
                Record Your First Laugh
              </button>
              <p className="text-sm text-gray-500 mt-4">
                💾 Your laughs are remembered in this browser, so they&apos;ll be here next time you visit.
              </p>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl text-gray-800 mb-2">Your Personal Collection</h2>
                <p className="text-gray-600">
                  {myLaughs.length} precious moment{myLaughs.length !== 1 ? "s" : ""} of joy
                </p>
                <p className="text-sm text-gray-500 mt-2">💡 Hover over a private laugh to make it public or delete it</p>
                <p className="text-sm text-gray-500 mt-1">
                  Public laughs can only be removed by the site owner.{" "}
                  <a href={GMAIL_COMPOSE_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-700">
                    Email us
                  </a>{" "}
                  if you&apos;d like one taken down.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {myLaughs.map((laugh) => (
                  <LaughCard
                    key={laugh.id}
                    laugh={laugh}
                    showPublicBadge
                    onMakePublic={() => makeMyLaughPublic(laugh.id)}
                    onDelete={() => deleteMyLaugh(laugh.id)}
                    onRemove={isAdmin && laugh.is_public ? () => adminRemoveLaugh(laugh.id) : undefined}
                  />
                ))}
              </div>

              <div className="text-center mt-12">
                <button onClick={openUpload} className="btn btn-primary text-lg px-8 py-3 inline-flex items-center gap-3">
                  <Upload className="h-6 w-6" />
                  Add Another Laugh
                </button>
                <p className="text-xs text-gray-500 mt-3">
                  Your collection is saved in this browser only. Laughs from other devices won&apos;t show up here.
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
