import { notFound } from "next/navigation";
import { Showcase } from "../../../design-system/showcase";

/** Every Glass UI component on one page. Development only. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Showcase />;
}
