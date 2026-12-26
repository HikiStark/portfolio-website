"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { coverPage, lookOf, type Cover } from "@/lib/page-cover";

/** The path of a plain click that leads to another page of this site, else null. */
function target(e: MouseEvent): URL | null {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const link = e.target instanceof Element && e.target.closest("a");
  if (!link || !link.href || link.hasAttribute("download") || (link.target && link.target !== "_self")) return null;
  const url = new URL(link.href);
  // Files such as the CV are not pages.
  if (url.origin !== window.location.origin || url.pathname === window.location.pathname || url.pathname.includes(".")) return null;
  return url;
}

/**
 * Shows a short loading screen on every link to another page. The back button stays instant, and
 * visitors who asked for less motion get plain links.
 */
export function PageTransition() {
  const router = useRouter();
  const path = usePathname();
  const cover = useRef<Cover>(null);

  useEffect(() => {
    // Before next/link, which leaves a click alone once it is handled.
    const click = (e: MouseEvent) => {
      const url = target(e);
      if (!url || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      cover.current?.remove();
      cover.current = coverPage(lookOf(url.pathname), () => router.push(url.pathname + url.search + url.hash));
    };
    window.addEventListener("click", click, { capture: true });
    return () => window.removeEventListener("click", click, { capture: true });
  }, [router]);

  useEffect(() => {
    cover.current?.arrive();
  }, [path]);

  return null;
}
