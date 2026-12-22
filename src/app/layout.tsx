import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "RRSS", template: "%s | RRSS" },
  description: "Follow Letterboxd diaries, SoundCloud artists and any RSS feed in one beautiful reader.",
  keywords: ["RSS", "feeds", "Letterboxd", "Soundcloud", "movies", "music"],
  authors: [{ name: "Daniel" }],
  openGraph: {
    type: "website",
    url: "https://feed.fortunedaniel.com",
    title: "RRSS",
    description: "A collection of RSS feeds from Letterboxd and Soundcloud",
    siteName: "RRSS",
    images: [
      {
        url: "https://i1.sndcdn.com/avatars-D5ZwRHDLgbBHRe6Q-sOTQaQ-original.jpg",
        alt: "RRSS Logo",
      },
    ],
  },
  // Installed on iOS: opens full screen with its own title and icon.
  appleWebApp: { capable: true, title: "RRSS", statusBarStyle: "default" },
  // iOS keeps this icon as is: web apps can't ship dark/tinted home-screen variants (tested: media queries are ignored).
  icons: { apple: "/icons/apple-touch-icon.png" },
  twitter: {
    card: "summary",
    title: "RRSS",
    description: "A collection of RSS feeds",
  },
};

export const viewport: Viewport = {
  // "cover" lets the app draw under the notch / home indicator; layouts pad with env(safe-area-inset-*).
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full selection:bg-tint/25">
        {children}
      </body>
    </html>
  );
}
