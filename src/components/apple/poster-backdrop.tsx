/* eslint-disable @next/next/no-img-element -- remote feed images, next/image not configured for every feed host */
import { getDemoFeeds, getLatestItems } from "@/lib/reader/queries";

/** Up to `count` picture URLs from the demo feeds; an empty list if the database is unreachable. */
async function demoPictures(count: number): Promise<string[]> {
  try {
    const feeds = await getDemoFeeds();
    const items = await getLatestItems(feeds.map((f) => f.id), 200);
    return items.flatMap((i) => (i.imageUrl ? [i.imageUrl] : [])).slice(0, count);
  } catch (error) {
    // Decorative only: the page must still render without it.
    console.error("poster backdrop: could not load demo pictures", error);
    return [];
  }
}

/** Full-screen wall of posters and artwork behind the landing and auth screens, so the glass has something to refract. */
export async function PosterBackdrop() {
  const pictures = await demoPictures(40);
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-[#f2f2f7] dark:bg-black">
      <div className="absolute -inset-8 grid -rotate-6 scale-110 grid-cols-4 gap-3 opacity-90 sm:grid-cols-6 lg:grid-cols-8">
        {pictures.map((src, index) => (
          <img key={`${src}-${index}`} src={src} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-xl object-cover" />
        ))}
      </div>
      {/* Wash so the text on top stays readable in both themes */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#f2f2f7]/40 via-[#f2f2f7]/70 to-[#f2f2f7] dark:from-black/40 dark:via-black/70 dark:to-black" />
    </div>
  );
}
