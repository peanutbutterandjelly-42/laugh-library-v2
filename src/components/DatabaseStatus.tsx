"use client";

import { AlertTriangle, CheckCircle, Wifi } from "lucide-react";
import { useSite } from "./SiteShell";

export default function DatabaseStatus() {
  const { publicLaughs, loading, error } = useSite();

  if (loading) return null;

  if (error) {
    return (
      <div className="fixed bottom-4 right-4 z-30 hidden sm:block">
        <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3 shadow-lg max-w-sm flex items-start gap-2">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-yellow-800">Can&apos;t reach the database</p>
            <p className="text-xs text-yellow-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-30 hidden sm:block">
      <div className="bg-green-100 border border-green-300 rounded-lg p-3 shadow-lg flex items-center gap-2">
        <CheckCircle className="h-5 w-5 text-green-600" />
        <Wifi className="h-4 w-4 text-green-600" />
        <div>
          <span className="text-sm font-medium text-green-800">Global Database</span>
          {publicLaughs.length > 0 && (
            <div className="text-xs text-green-700">
              {publicLaughs.length} public laugh{publicLaughs.length !== 1 ? "s" : ""} shared
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
