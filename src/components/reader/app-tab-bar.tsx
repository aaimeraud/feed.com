"use client";

import { CircleDot, Library, Newspaper, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TabBar } from "@/design-system";
import { useReader } from "./reader-provider";

export function AppTabBar() {
  const pathname = usePathname();
  const { unreadTotal } = useReader();
  const tabs = [
    { id: "today", label: "Today", icon: Newspaper, href: "/feed" },
    { id: "unread", label: "Unread", icon: CircleDot, href: "/unread", badge: unreadTotal },
    { id: "starred", label: "Starred", icon: Star, href: "/starred", filled: true },
    { id: "library", label: "Library", icon: Library, href: "/library" },
  ];
  // A feed's own page (/feeds/…) is reached from the library.
  const current = pathname.startsWith("/feeds/") ? "library" : tabs.find((t) => t.href === pathname)?.id;
  return <TabBar items={tabs} value={current ?? null} linkAs={Link} />;
}
