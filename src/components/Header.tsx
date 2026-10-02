"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, ShieldCheck, Upload, User } from "lucide-react";
import { useSite } from "./SiteShell";

const NAV = {
  home: { href: "/", label: "Home", Icon: Home },
  map: { href: "/map", label: "Map", Icon: MapPin },
  mine: { href: "/your-laughs", label: "Your Laughs!", Icon: User },
};

export default function Header() {
  const pathname = usePathname();
  const { openUpload, isAdmin } = useSite();

  // Like v1: show links to the two pages you're not currently on
  const links =
    pathname === "/map"
      ? [NAV.home, NAV.mine]
      : pathname === "/your-laughs"
        ? [NAV.map, NAV.home]
        : [NAV.map, NAV.mine];

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center gap-2">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="h-11 w-11 sm:h-[76px] sm:w-[76px] object-contain shrink-0" />
          <span className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-900 whitespace-nowrap">
            <span className="text-secondary-500">Laugh</span> Library
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:flex items-center gap-1 rounded-full bg-green-100 text-green-800 border border-green-300 px-2 py-1 text-xs font-medium"
              title="Signed in as site owner"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden md:inline">Owner</span>
            </Link>
          )}
          {links.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className="btn btn-outline px-2.5 sm:px-4 flex items-center gap-2" aria-label={label}>
              <Icon className="h-5 w-5" />
              <span className="hidden md:inline">{label}</span>
            </Link>
          ))}
          <button onClick={openUpload} className="btn btn-primary px-2.5 sm:px-4 flex items-center gap-2" aria-label="Upload a laugh">
            <Upload className="h-5 w-5" />
            <span className="hidden sm:inline">Upload a Laugh!</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
