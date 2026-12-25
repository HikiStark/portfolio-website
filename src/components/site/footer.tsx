import Link from "next/link";
import { profile } from "@/content/cv";
import { ButtonLink } from "./primitives";

const SOCIAL = [
  { label: "LinkedIn", href: profile.linkedin },
  { label: "GitHub", href: profile.github },
  { label: "Instagram", href: profile.instagram },
];

export function Footer() {
  return (
    <footer id="contact" className="scroll-mt-28 bg-ink text-white">
      <div className="wrap pt-20 pb-28">
        <h2 className="font-heading text-[34px] leading-[1.05] font-semibold tracking-[-0.025em] sm:text-[48px]">
          Let&rsquo;s talk.
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/75">
          Hiring, or have a process you want an AI agent to take over? Send me a short note.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`mailto:${profile.email}`} className="bg-white text-ink hover:bg-brand-soft">
            {profile.email}
          </ButtonLink>
          <ButtonLink href={profile.phoneHref} className="border border-white/30 bg-transparent hover:bg-white/10">
            {profile.phone}
          </ButtonLink>
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          {SOCIAL.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:underline"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-16 border-t border-white/15 pt-6 text-[13px] leading-relaxed text-white/60">
          <p>
            © {new Date().getFullYear()} {profile.name}, {profile.location}.{" "}
            <Link href="/impressum" className="underline underline-offset-2 hover:text-white">
              Legal notice
            </Link>
            {" · "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
              Privacy policy
            </Link>
          </p>
          <p className="mt-2 max-w-3xl">
            The assistant on this site answers as Hiki using OpenAI models and can make mistakes. Please confirm anything
            important by email. Text and voice you send to it are processed by OpenAI.
          </p>
        </div>
      </div>
    </footer>
  );
}
