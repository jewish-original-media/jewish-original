"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const Tablets = dynamic(() => import("./tablets").then((m) => m.Tablets), {
  ssr: false,
});

const SEEN = "jom-welcome";
/** Nobody is interrupted in their first moments here. */
const SETTLE_MS = 8_000;
/** How far down a page counts as having had a good look. */
const SCROLLED = 0.6;
const QUIET_PAGES = ["/support", "/privacy", "/terms"];

function seen() {
  try {
    return localStorage.getItem(SEEN) !== null;
  } catch {
    // Without storage we could not keep the promise to show it only once.
    return true;
  }
}

/**
 * The founders' welcome. Shown once per visitor, on whichever page they come
 * to first, when they reach for the way out or have read well down the page.
 * Add ?welcome to any address to see it again.
 */
export function Welcome() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const asked = new URLSearchParams(location.search).has("welcome");
    if (!asked && (QUIET_PAGES.includes(path) || seen())) return;

    let settled = false;
    const show = () => {
      if (
        !asked &&
        (!settled || seen() || document.activeElement?.matches("input, iframe"))
      ) {
        return;
      }
      stop();
      try {
        localStorage.setItem(SEEN, "1");
      } catch {}
      setOpen(true);
    };
    const onLeave = (event: MouseEvent) => {
      if (!event.relatedTarget && event.clientY <= 0) show();
    };
    const onScroll = () => {
      const { scrollHeight } = document.documentElement;
      if (scrollY + innerHeight >= scrollHeight * SCROLLED && scrollY > 200) {
        show();
      }
    };
    const timer = setTimeout(
      () => {
        settled = true;
        if (asked) show();
      },
      asked ? 300 : SETTLE_MS,
    );
    function stop() {
      clearTimeout(timer);
      document.removeEventListener("mouseout", onLeave);
      removeEventListener("scroll", onScroll);
    }
    document.addEventListener("mouseout", onLeave);
    addEventListener("scroll", onScroll, { passive: true });
    return stop;
  }, [path]);

  return open ? <Tablets onClose={() => setOpen(false)} /> : null;
}
