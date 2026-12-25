import Link from "next/link";
import { entries, entryHref, profile } from "@/content/cv";
import { PartsTray } from "@/components/pixel/parts";
import { PixelWord } from "@/components/pixel/pixel-word";
import { MunichTime } from "./munich-time";
import { ButtonLink } from "./primitives";

const SOCIAL = [
  { label: "LinkedIn", href: profile.linkedin },
  { label: "GitHub", href: profile.github },
  { label: "Instagram", href: profile.instagram },
];

export function Footer() {
  const parts = entries.map((e) => ({ slug: e.slug, name: e.name, href: entryHref(e), sprite: e.sprite }));
  return (
    <footer id="contact" className="scroll-mt-16 bg-ink text-white" data-dark>
      <div className="wrap pt-12 md:pt-16">
        <div data-cursor="none">
          <PixelWord text="SAY HI" className="block aspect-[31/8] w-full touch-pan-y" />
        </div>
        <div className="mt-6 grid gap-12 pb-16 md:mt-10 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <div>
            <h2 className="max-w-lg text-[27px] leading-[1.16] tracking-[-0.025em] md:text-[36px]">
              Hiring, or have a process you want an agent to take over? Send me a short note.
            </h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={`mailto:${profile.email}`} className="bg-white text-ink hover:text-white focus-visible:text-white">
                {profile.email}
              </ButtonLink>
              <ButtonLink href={profile.phoneHref} className="bg-white/12">
                {profile.phone}
              </ButtonLink>
            </div>
            <p className="mt-6 min-h-6 text-[15px] text-white/75">
              <MunichTime />
            </p>
          </div>
          <PartsTray parts={parts} />
        </div>
        <div className="flex flex-wrap justify-between gap-x-10 gap-y-5 border-t border-white/20 pt-6 pb-28 text-[13.5px] leading-relaxed text-white/65">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-white">
            {SOCIAL.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/impressum" className="underline-offset-4 hover:underline">
                Legal notice
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="underline-offset-4 hover:underline">
                Privacy policy
              </Link>
            </li>
          </ul>
          <p className="max-w-xl">
            © {new Date().getFullYear()} {profile.name}. The assistant on this site answers as Hiki using OpenAI models and
            can make mistakes. Please confirm anything important by email. Text and voice you send to it are processed by
            OpenAI.
          </p>
        </div>
      </div>
    </footer>
  );
}
