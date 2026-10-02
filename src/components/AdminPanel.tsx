"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader, LogOut, Mail, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useSite } from "./SiteShell";

export default function AdminPanel() {
  const { session, isAdmin, signOut } = useSite();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      // Only existing accounts (the site owner's) can sign in; visitors can't create one
      options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: false },
    });
    setSending(false);
    // Don't reveal which emails have accounts
    if (error && !/signup|not allowed|not found/i.test(error.message)) {
      setError(error.message);
    } else {
      setSent(true);
    }
  }

  return (
    <div className="min-h-[70vh] bg-gradient-to-br from-primary-50 via-secondary-50 to-accent-50 px-4 py-16">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex justify-center mb-6">
          <div className="bg-primary-100 p-3 rounded-full">
            <ShieldCheck className="h-8 w-8 text-primary-600" />
          </div>
        </div>
        <h1 className="text-2xl text-center mb-2">Site owner</h1>

        {session ? (
          <div className="text-center space-y-4">
            <p className="text-gray-600">
              Signed in as <strong>{session.user.email}</strong>
            </p>
            {isAdmin ? (
              <p className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-3 text-sm">
                You can now remove any laugh. Hover over a laugh in the{" "}
                <Link href="/" className="underline">
                  gallery
                </Link>{" "}
                and open its ⋮ menu to find <strong>Remove from site</strong>.
              </p>
            ) : (
              <p className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-3 text-sm">
                This account isn&apos;t a site owner, so it can&apos;t remove laughs.
              </p>
            )}
            <button onClick={signOut} className="btn btn-outline inline-flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        ) : sent ? (
          <div className="text-center space-y-3">
            <Mail className="h-10 w-10 text-primary-500 mx-auto" />
            <p className="text-gray-700">
              If that&apos;s the site owner&apos;s email, a sign-in link is on its way. Open it on this device.
            </p>
            <button onClick={() => setSent(false)} className="text-sm text-gray-500 underline">
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={sendLink} className="space-y-4">
            <p className="text-gray-600 text-center text-sm">
              Enter the site owner&apos;s email and we&apos;ll send a one-time sign-in link. No password needed.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Email"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={sending} className="w-full btn btn-primary flex items-center justify-center gap-2">
              {sending ? <Loader className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              {sending ? "Sending..." : "Email me a sign-in link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
