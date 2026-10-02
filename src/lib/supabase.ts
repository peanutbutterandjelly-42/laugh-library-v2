import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const LAUGH_COLUMNS =
  "id, audio_url, gif_url, duration, title, is_public, location_latitude, location_longitude, location_country, created_at";

export type Laugh = {
  id: string;
  audio_url: string;
  gif_url: string | null;
  duration: number | null;
  title: string | null;
  is_public: boolean;
  location_latitude: number | null;
  location_longitude: number | null;
  location_country: string | null;
  created_at: string;
};
