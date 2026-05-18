const LAUGH_ADJECTIVES = [
  "Joyful", "Bubbly", "Radiant", "Gleeful", "Merry",
  "Zesty", "Sunny", "Breezy", "Sparkly", "Giggly",
  "Bouncy", "Dazzling", "Chipper", "Lively", "Peppy",
];

const LAUGH_NOUNS = [
  "Chuckle", "Giggle", "Chortle", "Cackle", "Guffaw",
  "Snicker", "Titter", "Glee", "Howl", "Roar",
  "Snort", "Belly Laugh", "Bellow", "Hoot", "Wheeze",
];

export function generateLaughName(): string {
  const adj = LAUGH_ADJECTIVES[Math.floor(Math.random() * LAUGH_ADJECTIVES.length)];
  const noun = LAUGH_NOUNS[Math.floor(Math.random() * LAUGH_NOUNS.length)];
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `${adj} ${noun} #${num}`;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

const OFFENSIVE_WORDS = ["damn", "hell", "crap"];

export function containsOffensiveLanguage(text: string): boolean {
  const lower = text.toLowerCase();
  return OFFENSIVE_WORDS.some((word) => lower.includes(word));
}

export function latLngToSvgPoint(
  lat: number,
  lng: number,
  mapWidth: number,
  mapHeight: number
): { x: number; y: number } {
  const x = ((lng + 180) / 360) * mapWidth;
  const latRad = (lat * Math.PI) / 180;
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const y = mapHeight / 2 - (mapWidth * mercN) / (2 * Math.PI);
  return { x, y };
}
