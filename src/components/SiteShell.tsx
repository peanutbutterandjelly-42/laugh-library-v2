"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, LAUGH_COLUMNS, type Laugh } from "@/lib/supabase";
import { loadMyLaughs, saveMyLaughs, type MyLaugh } from "@/lib/myLaughs";
import Header from "./Header";
import Footer from "./Footer";
import UploadModal from "./UploadModal";
import DatabaseStatus from "./DatabaseStatus";

type SiteContextValue = {
  publicLaughs: Laugh[];
  loading: boolean;
  error: string | null;
  myLaughs: MyLaugh[];
  refreshPublicLaughs: () => Promise<void>;
  openUpload: () => void;
  addMyLaugh: (laugh: MyLaugh) => void;
  makeMyLaughPublic: (id: string) => Promise<void>;
  deleteMyLaugh: (id: string) => Promise<void>;
  session: Session | null;
  isAdmin: boolean;
  adminRemoveLaugh: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteShell");
  return ctx;
}

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const [publicLaughs, setPublicLaughs] = useState<Laugh[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myLaughs, setMyLaughs] = useState<MyLaugh[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const fetchPublicLaughs = useCallback(async () => {
    const { data, error } = await supabase
      .from("laughs")
      .select(LAUGH_COLUMNS)
      .eq("is_public", true)
      .eq("moderation_status", "active")
      .is("deleted_at", null)
      .eq("deleted_by_user", false)
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      setError(error.message);
    } else {
      setError(null);
      setPublicLaughs((data ?? []) as Laugh[]);
    }
    setLoading(false);
  }, []);

  // Site-owner sign-in (magic link). Visitors never sign in.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(false);
      return;
    }
    // The database decides who's an admin; this only controls which buttons show
    supabase.rpc("is_admin").then(({ data }) => setIsAdmin(data === true));
  }, [session]);

  useEffect(() => {
    fetchPublicLaughs();
    setMyLaughs(loadMyLaughs());
  }, [fetchPublicLaughs]);

  const updateMyLaughs = useCallback((update: (prev: MyLaugh[]) => MyLaugh[]) => {
    setMyLaughs((prev) => {
      const next = update(prev);
      saveMyLaughs(next);
      return next;
    });
  }, []);

  const addMyLaugh = useCallback(
    (laugh: MyLaugh) => {
      updateMyLaughs((prev) => [laugh, ...prev]);
      if (laugh.is_public) fetchPublicLaughs();
    },
    [updateMyLaughs, fetchPublicLaughs]
  );

  const makeMyLaughPublic = useCallback(
    async (id: string) => {
      const laugh = myLaughs.find((l) => l.id === id);
      if (!laugh) return;
      const { data, error } = await supabase.rpc("set_laugh_public", {
        laugh_id: id,
        owner_token: laugh.owner_token,
      });
      if (error || data !== true) throw new Error(error?.message ?? "This laugh couldn't be found.");
      updateMyLaughs((prev) => prev.map((l) => (l.id === id ? { ...l, is_public: true } : l)));
      fetchPublicLaughs();
    },
    [myLaughs, updateMyLaughs, fetchPublicLaughs]
  );

  const deleteMyLaugh = useCallback(
    async (id: string) => {
      const laugh = myLaughs.find((l) => l.id === id);
      if (!laugh) return;
      if (laugh.is_public) throw new Error("Public laughs can only be removed by the site owner.");
      const { data, error } = await supabase.rpc("delete_my_laugh", {
        laugh_id: id,
        owner_token: laugh.owner_token,
      });
      if (error) throw new Error(error.message);
      // false means it's already gone from the database; drop it from this list too
      if (data !== true) console.warn("Laugh was already deleted in the database:", id);
      updateMyLaughs((prev) => prev.filter((l) => l.id !== id));
    },
    [myLaughs, updateMyLaughs]
  );

  const adminRemoveLaugh = useCallback(
    async (id: string) => {
      const { data, error } = await supabase.rpc("admin_remove_laugh", { laugh_id: id });
      if (error) throw new Error(error.message);
      if (data !== true) throw new Error("This laugh was already removed.");
      await fetchPublicLaughs();
    },
    [fetchPublicLaughs]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value: SiteContextValue = {
    publicLaughs,
    loading,
    error,
    myLaughs,
    refreshPublicLaughs: fetchPublicLaughs,
    openUpload: () => setIsUploadOpen(true),
    addMyLaugh,
    makeMyLaughPublic,
    deleteMyLaugh,
    session,
    isAdmin,
    adminRemoveLaugh,
    signOut,
  };

  return (
    <SiteContext.Provider value={value}>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">{children}</main>
        <Footer />
        {isUploadOpen && <UploadModal onClose={() => setIsUploadOpen(false)} />}
        <DatabaseStatus />
      </div>
    </SiteContext.Provider>
  );
}
