import Link from "next/link";
import { AppIcon } from "@/components/apple/app-icon";
import { c } from "@/components/apple/tokens";

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="text-center">
      <Link href="/" aria-label="AimeRSS home" className="inline-block">
        <AppIcon className="size-14" />
      </Link>
      <h1 className={`mt-5 text-[28px] font-bold tracking-tight ${c.label}`}>{title}</h1>
      <p className={`mt-1 text-[15px] ${c.secondary}`}>{subtitle}</p>
    </header>
  );
}

export function AuthFooter({ text, href, link }: { text: string; href: string; link: string }) {
  return (
    <p className={`mt-6 text-center text-[15px] ${c.secondary}`}>
      {text}{" "}
      <Link href={href} className={`font-semibold ${c.tint}`}>
        {link}
      </Link>
    </p>
  );
}
