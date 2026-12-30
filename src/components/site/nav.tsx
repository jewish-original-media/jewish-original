"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { jewishTodayUrl } from "@/lib/site";

const NAV = [
  { label: "Jewish Today", href: jewishTodayUrl },
  { label: "Timeline", href: "/#timeline" },
  { label: "On This Day", href: "/history" },
  { label: "Kesher", href: "https://kesher.jewishoriginal.com" },
  { label: "Podcast", href: "/podcasts" },
  { label: "About", href: "/about" },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      <ul className="j-nav">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link
              aria-current={pathname.startsWith(item.href) ? "page" : undefined}
              href={item.href}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
