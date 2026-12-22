/** Shown at once while a screen loads, so a tap on a tab answers immediately. Same shapes as the real page. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse motion-reduce:animate-none">
      <div className="mt-8 h-10 w-40 rounded-xl bg-fill md:mt-24" />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="aspect-[4/7] rounded-2xl bg-fill" />
        ))}
      </div>
    </div>
  );
}
