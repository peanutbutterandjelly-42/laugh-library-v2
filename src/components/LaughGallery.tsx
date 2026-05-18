"use client";

import { useEffect, useState } from "react";
import { supabase, type Laugh } from "@/lib/supabase";
import LaughCard from "./LaughCard";

export default function LaughGallery() {
  const [laughs, setLaughs] = useState<Laugh[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLaughs() {
      const { data, error } = await supabase
        .from("laughs")
        .select("*")
        .eq("is_public", true)
        .eq("moderation_status", "active")
        .is("deleted_at", null)
        .eq("deleted_by_user", false)
        .order("created_at", { ascending: false })
        .limit(48);

      if (error) {
        setError("Could not load laughs. Please try again.");
      } else {
        setLaughs(data as Laugh[]);
      }
      setLoading(false);
    }

    fetchLaughs();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl h-52 animate-pulse border border-amber-100"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 text-stone-500">
        <p className="text-4xl mb-3">😢</p>
        <p>{error}</p>
      </div>
    );
  }

  if (laughs.length === 0) {
    return (
      <div className="text-center py-16 text-stone-500">
        <p className="text-4xl mb-3">🎤</p>
        <p className="font-medium">No laughs yet!</p>
        <p className="text-sm mt-1">Be the first to share your laugh with the world.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {laughs.map((laugh) => (
        <LaughCard key={laugh.id} laugh={laugh} />
      ))}
    </div>
  );
}
