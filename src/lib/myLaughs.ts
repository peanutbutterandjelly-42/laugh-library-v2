// Laughs uploaded from this browser. There are no accounts yet, so "Your Laughs!"
// is remembered per browser. Each laugh keeps a secret owner token; the
// database only stores its hash, and needs the token to publish or delete.

export type MyLaugh = {
  id: string;
  title: string;
  gif_url: string;
  audio_url: string;
  duration: number;
  is_public: boolean;
  created_at: string;
  owner_token: string;
};

const STORAGE_KEY = "laugh-library:my-laughs:v1";

export function loadMyLaughs(): MyLaugh[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMyLaughs(laughs: MyLaugh[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(laughs));
  } catch {
    // Storage full or blocked (private browsing) — the laugh is still in the database
  }
}
