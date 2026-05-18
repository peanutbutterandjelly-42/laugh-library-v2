import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Laugh Library — Share Joy from Around the World",
  description:
    "Upload and discover laughs from every corner of the globe. Laughter bridges gaps, brings people together, and spreads universal joy.",
  openGraph: {
    title: "Laugh Library",
    description: "The universal echo for happiness.",
    url: "https://laughlibrary.org",
    siteName: "Laugh Library",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
