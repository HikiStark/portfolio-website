import Link from "next/link";
import { profile } from "@/content/cv";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ButtonLink } from "./primitives";

const LINKS = [
  { href: "/#now", label: "Now" },
  { href: "/#experience", label: "Experience" },
  { href: "/#projects", label: "Projects" },
  { href: "/#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-canvas/90 backdrop-blur-md">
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
                "rounded-full px-2.5 py-1.5 text-[14.5px] font-medium text-body transition-colors hover:bg-hover hover:text-ink md:px-3.5",
                // Very narrow phones have room for four links; contact is in the footer.
                l.href === "#contact" && "max-[359px]:hidden",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <ButtonLink href={profile.cvPath} download className="h-9 px-4 text-[14px]">
          Download CV
        </ButtonLink>
      </div>
    </header>
  );
}
