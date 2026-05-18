"use client";

import { useState, useCallback } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LaughGallery from "@/components/LaughGallery";
import MapView from "@/components/MapView";
import UploadModal from "@/components/UploadModal";

type Page = "home" | "map";

export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [galleryKey, setGalleryKey] = useState(0);

  const handleUploadSuccess = useCallback(() => {
    setGalleryKey((k) => k + 1);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onUploadClick={() => setIsUploadOpen(true)}
      />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        {currentPage === "home" && (
          <>
            {/* Hero */}
            <section className="text-center mb-12">
              <h1 className="text-4xl sm:text-5xl font-bold text-stone-800 leading-tight">
                The Universal Echo{" "}
                <span className="text-amber-500">for Happiness</span>
              </h1>
              <p className="mt-4 text-lg text-stone-500 max-w-2xl mx-auto">
                Laughter can bridge gaps in times of conflict and bring even the
                most different of people closer together. Upload your laugh and
                join a global chorus of joy.
              </p>
              <button
                onClick={() => setIsUploadOpen(true)}
                className="mt-6 px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold text-lg rounded-2xl shadow-lg transition-all active:scale-95 hover:shadow-xl"
              >
                🎙️ Share Your Laugh
              </button>
            </section>

            {/* Stats strip */}
            <div className="flex justify-center gap-8 mb-10 text-center">
              <div>
                <p className="text-2xl font-bold text-amber-600">🌍</p>
                <p className="text-xs text-stone-500 mt-1">Worldwide</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">😂</p>
                <p className="text-xs text-stone-500 mt-1">Every Laugh</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">🔓</p>
                <p className="text-xs text-stone-500 mt-1">Free Forever</p>
              </div>
            </div>

            {/* Gallery */}
            <section>
              <h2 className="text-2xl font-bold text-stone-800 mb-5">
                Gallery of Laughs
              </h2>
              <LaughGallery key={galleryKey} />
            </section>
          </>
        )}

        {currentPage === "map" && <MapView />}
      </main>

      <Footer />

      {isUploadOpen && (
        <UploadModal
          onClose={() => setIsUploadOpen(false)}
          onSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
}
