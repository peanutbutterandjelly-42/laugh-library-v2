import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Laugh = {
  id: string;
  audio_url: string;
  gif_url: string | null;
  duration: number | null;
  title: string | null;
  is_public: boolean;
  location_latitude: number | null;
  location_longitude: number | null;
  location_city: string | null;
  location_country: string | null;
  moderation_status: "active" | "flagged" | "removed";
  created_at: string;
};
