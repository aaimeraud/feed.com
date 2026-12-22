import Link from "next/link";
import { AppIcon } from "@/components/apple/app-icon";

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="text-center">
      <Link href="/" aria-label="RRSS home" className="inline-block">
        <AppIcon className="size-14" />
      </Link>
      <h1 className="mt-5 text-[28px] font-bold tracking-tight text-label">{title}</h1>
      <p className="mt-1 text-subhead text-secondary">{subtitle}</p>
    </header>
  );
}

export function AuthFooter({ text, href, link }: { text: string; href: string; link: string }) {
  return (
    <p className="mt-6 text-center text-subhead text-secondary">
      {text}{" "}
      <Link href={href} className="font-semibold text-tint">
        {link}
      </Link>
    </p>
  );
}
