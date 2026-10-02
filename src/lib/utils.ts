import { MAP_TOP_OFFSET, MAP_WIDTH } from "@/data/worldMap";

export const MAX_LAUGH_SECONDS = 30;

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

// "My Laugh", "My 2nd Laugh", "My 3rd Laugh"… based on how many you've saved
export function nextLaughName(savedCount: number): string {
  return savedCount === 0 ? "My Laugh" : `My ${ordinal(savedCount + 1)} Laugh`;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// Tenths of a second, for the trimmer where laughs are often only a few seconds long
export function formatTimePrecise(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00.0";
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${mins}:${secs}`;
}

const OFFENSIVE_WORDS = [
  "fuck", "fucking", "motherfucker", "shit", "bitch", "bastard", "asshole",
  "dickhead", "prick", "cunt", "whore", "slut", "nigger", "faggot", "retard",
  "spic", "chink", "kike", "wetback", "nazi", "hitler", "rape",
];

// Whole-word matching, so titles like "Hello" or "classic" aren't blocked
export function containsOffensiveLanguage(text: string): boolean {
  const words = text.toLowerCase().split(/[^a-z]+/);
  return words.some((word) => OFFENSIVE_WORDS.includes(word));
}

// Same Mercator projection used to draw src/data/worldMap.ts
export function projectToMap(lat: number, lng: number): { x: number; y: number } {
  const k = MAP_WIDTH / (2 * Math.PI);
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const x = ((lng + 180) / 360) * MAP_WIDTH;
  const y = MAP_TOP_OFFSET - k * Math.log(Math.tan(Math.PI / 4 + (clampedLat * Math.PI) / 360));
  return { x, y };
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
