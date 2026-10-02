import type { Metadata } from "next";
import { Gluten } from "next/font/google";
import SiteShell from "@/components/SiteShell";
import "./globals.css";

const gluten = Gluten({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-gluten",
});

export const metadata: Metadata = {
  title: "The Laugh Library",
  description: "A global gallery of laughter from around the world.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "The Laugh Library",
    description: "The universal echo for happiness.",
    url: "https://laughlibrary.org",
    siteName: "The Laugh Library",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={gluten.variable}>
      <body className="font-gluten bg-gray-50">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
