import type { MetadataRoute } from "next";

// Web app manifest: lets the site be installed on a phone home screen and open without browser chrome.
// Docs: https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RRSS",
    short_name: "RRSS",
    description: "Your RSS feeds, beautifully.",
    start_url: "/feed",
    scope: "/",
    display: "standalone",
    background_color: "#f2f2f7",
    theme_color: "#f2f2f7",
    icons: [
      // Made in Icon Composer (rrss-assets), resized into public/icons.
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
