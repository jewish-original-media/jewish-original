"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { products } from "@/lib/site";

const PAGES = [
  { short: "About", href: "/about", isNew: false },
  { short: "Support", href: "/support", isNew: false },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      <ul className="j-nav">
        {[...products, ...PAGES].map(({ href, isNew, short }) => (
          <li key={href}>
            <Link
              aria-current={pathname.startsWith(href) ? "page" : undefined}
              href={href}
            >
              {short}
              {isNew ? <span className="j-new">New</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
