export const LAUGH_GIFS: string[] = [
  "/gifs/laugh-1.gif",
  "/gifs/laugh-2.gif",
  "/gifs/laugh-3.gif",
  "/gifs/laugh-4.gif",
  "/gifs/laugh-5.gif",
  "/gifs/laugh-6.gif",
  "/gifs/laugh-7.gif",
];

// Laughs saved by v1 point at its old file names, e.g. "/THELAUGH5.gif"
// or "/LAUGH7 copy copy copy.gif". Map those to the same GIFs here.
export function resolveGif(url: string | null): string {
  if (!url) return LAUGH_GIFS[0];
  const legacy = url.match(/^\/(?:THE)?LAUGH(\d)[^/]*\.gif$/i);
  if (legacy) return LAUGH_GIFS[Number(legacy[1]) - 1] ?? LAUGH_GIFS[0];
  return url;
}

// laugh-6 has extra empty space around the face, so it's drawn a little larger
export function isLargeGif(url: string): boolean {
  return url.includes("laugh-6");
}
