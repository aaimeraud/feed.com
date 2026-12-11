import type { MetadataRoute } from "next";

// Web app manifest: lets the site be installed on a phone home screen and open without browser chrome.
// Docs: https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AimeRSS",
    short_name: "AimeRSS",
    description: "Your RSS feeds, beautifully.",
    start_url: "/feed",
    scope: "/",
    display: "standalone",
    background_color: "#f2f2f7",
    theme_color: "#f2f2f7",
    icons: [
      { src: "/app-icon/192", sizes: "192x192", type: "image/png" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
