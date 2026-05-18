export default function Footer() {
  return (
    <footer className="mt-20 border-t border-amber-200 bg-white/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-center">
        <div className="text-3xl mb-3">😂</div>
        <p className="text-lg font-semibold text-amber-700">Laugh Library</p>
        <p className="mt-1 text-sm text-stone-500 max-w-md mx-auto">
          The universal echo for happiness. Laughter can bridge gaps in times of
          conflict and bring even the most different of people closer together.
        </p>
        <p className="mt-6 text-xs text-stone-400">
          © {new Date().getFullYear()} Laugh Library · laughlibrary.org
        </p>
      </div>
    </footer>
  );
}
