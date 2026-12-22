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
  title: { default: "AimeRSS", template: "%s | AimeRSS" },
  description: "Follow Letterboxd diaries, SoundCloud artists and any RSS feed in one beautiful reader.",
  keywords: ["RSS", "feeds", "Letterboxd", "Soundcloud", "movies", "music"],
  authors: [{ name: "Daniel" }],
  openGraph: {
    type: "website",
    url: "https://feed.fortundaniel.com",
    title: "AimeRSS",
    description: "A collection of RSS feeds from Letterboxd and Soundcloud",
    siteName: "AimeRSS",
    images: [
      {
        url: "https://i1.sndcdn.com/avatars-D5ZwRHDLgbBHRe6Q-sOTQaQ-original.jpg",
        alt: "AimeRSS Logo",
      },
    ],
  },
  // Installed on iOS: opens full screen with its own title and icon.
  appleWebApp: { capable: true, title: "AimeRSS", statusBarStyle: "default" },
  icons: { apple: "/app-icon/180" },
  twitter: {
    card: "summary",
    title: "AimeRSS",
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
      <body className="min-h-full bg-[#f2f2f7] text-black selection:bg-[#007aff]/25 dark:bg-black dark:text-white">
        {children}
      </body>
    </html>
  );
}
