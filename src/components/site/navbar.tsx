import Link from "next/link";
import { profile } from "@/content/cv";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ButtonLink } from "./primitives";

const LINKS = [
  { href: "/#now", label: "Now" },
  { href: "/#projects", label: "Projects" },
  { href: "/#experience", label: "Experience" },
  { href: "/#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-canvas">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6">
        <div className="flex h-16 items-center">
          <Logo />
        </div>
        <nav
          aria-label="Main"
          className="order-3 -mx-2.5 flex w-full justify-between border-t border-rule py-1.5 md:order-none md:w-auto md:justify-start md:gap-1 md:border-0 md:py-0"
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "px-2.5 py-1.5 text-[15px] text-ink transition-colors hover:bg-ink hover:text-white md:px-2 lg:px-3.5",
                // Very narrow phones have room for four links; contact is in the footer.
                l.href === "#contact" && "max-[359px]:hidden",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <ButtonLink href={profile.cvPath} download className="h-10 px-4 text-[14.5px]">
          Download CV
        </ButtonLink>
      </div>
    </header>
  );
}
