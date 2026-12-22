import { LargeTitle } from "@/design-system";

/** Large title with room for the tab bar, which sits at the top from md. */
export function ScreenTitle(props: React.ComponentProps<typeof LargeTitle>) {
  return (
    <div className="md:pt-14">
      <LargeTitle {...props} />
    </div>
  );
}
