"use client";

type Page = "home" | "map";

type Props = {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onUploadClick: () => void;
};

export default function Header({ currentPage, onNavigate, onUploadClick }: Props) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-amber-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2 group"
        >
          <span className="text-2xl">😂</span>
          <span className="text-xl font-bold text-amber-700 group-hover:text-amber-600 transition-colors">
            Laugh Library
          </span>
        </button>

        <nav className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => onNavigate("home")}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              currentPage === "home"
                ? "bg-amber-100 text-amber-800"
                : "text-stone-600 hover:text-amber-700 hover:bg-amber-50"
            }`}
          >
            Gallery
          </button>
          <button
            onClick={() => onNavigate("map")}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              currentPage === "map"
                ? "bg-amber-100 text-amber-800"
                : "text-stone-600 hover:text-amber-700 hover:bg-amber-50"
            }`}
          >
            🗺 World Map
          </button>
          <button
            onClick={onUploadClick}
            className="ml-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-full text-sm shadow transition-all active:scale-95"
          >
            + Share a Laugh
          </button>
        </nav>
      </div>
    </header>
  );
}
