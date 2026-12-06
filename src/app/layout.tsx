import type { Metadata, Viewport } from "next";
import {
  Great_Vibes,
  Inter,
  Noto_Sans_Devanagari,
  Noto_Sans_Telugu,
  Playfair_Display,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-great-vibes",
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "600"],
  variable: "--font-noto-telugu",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "600"],
  variable: "--font-noto-devanagari",
});

export const metadata: Metadata = {
  title: "Smriti Sthal — 3D Granite Memorial Monument",
  description:
    "Smriti Sthal: Interactive 3D Granite Memorial Monument with customizable engraved plaques, photo uploads, and day/night lighting.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${greatVibes.variable} ${notoTelugu.variable} ${notoDevanagari.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}

