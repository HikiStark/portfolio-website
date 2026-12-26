import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { entries, entryHref, period, type Entry, type Section } from "@/content/cv";
import { NoviGuide, NoviPerch } from "@/components/novi/novi-guide";
import { NoviSteps } from "@/components/novi/novi-steps";
import { CollectPart } from "@/components/pixel/parts";
import { PixelCover } from "@/components/pixel/pixel-cover";
import { Sprite } from "@/components/pixel/sprite";
import { ButtonLink, Tag } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { Steps } from "./steps";

/** Left column of a section, with Novi's feet on the line below. */
const PERCH = "mt-6 -mb-12 self-end md:col-start-1 md:row-start-2 md:mt-0 md:-mb-16";

function SectionBody({ section }: { section: Section }) {
  if (section.steps?.some((s) => s.act)) return <NoviSteps heading={section.heading} steps={section.steps} />;

  return (
    <section className="border-t border-line py-12 md:py-16">
      <div className={section.steps ? "" : "grid gap-5 md:grid-cols-[1fr_1.6fr] md:grid-rows-[auto_1fr] md:gap-x-12"}>
        <h2 className="max-w-xl text-[27px] leading-[1.08] tracking-[-0.03em] text-ink md:text-[34px]">{section.heading}</h2>
        <div className={section.steps ? "mt-5" : "md:col-start-2 md:row-span-2 md:row-start-1"}>
          {section.text?.map((t) => (
            <p key={t} className="mb-4 max-w-2xl text-[18px] leading-relaxed text-body last:mb-0">
              {t}
            </p>
          ))}
          {section.points && (
            <ul className="max-w-2xl">
              {section.points.map((p) => (
                <li key={p} className="flex gap-4 border-b border-rule py-4 text-[18px] leading-relaxed text-body first:pt-0 last:border-0">
                  <span aria-hidden className="mt-[11px] size-2 shrink-0 bg-signal" />
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
        {section.novi && <NoviPerch {...section.novi} className={PERCH} />}
      </div>
      {section.steps && (
        <div className="mt-10">
          <Steps steps={section.steps} />
        </div>
      )}
    </section>
  );
}

export function EntryPage({ entry }: { entry: Entry }) {
  const index = entries.findIndex((e) => e.slug === entry.slug);
  const next = entries[(index + 1) % entries.length];
  const hasNovi = entry.slug === "notiva";
  const back = entry.kind === "experience" ? "All experience" : "All projects";

  return (
    <article data-cursor={entry.sprite} className={hasNovi ? "overflow-x-clip" : undefined}>
      {hasNovi && <NoviGuide />}
      <CollectPart slug={entry.slug} />
      <header>
        <div className="wrap relative grid md:grid-cols-[1fr_340px]">
          <div className="pt-8 pb-8 md:py-10 md:pr-8">
            <Link href={`/#${entry.kind}`} data-cursor="back" className="text-[15px] text-body underline-offset-4 hover:text-ink hover:underline">
              {back}
            </Link>
            <h1 className="mt-5 text-[clamp(38px,6.2vw,76px)] leading-[0.96] font-light tracking-[-0.045em] text-balance text-ink">
              {entry.name}
            </h1>
          </div>
          <dl className="grid content-end gap-4 pb-8 text-[15px] leading-snug md:border-l md:border-rule md:py-10 md:pl-8">
            <div>
              <dt className="text-subtle">Role</dt>
              <dd className="text-ink">{entry.role}</dd>
            </div>
            <div>
              <dt className="text-subtle">When and where</dt>
              <dd className="text-ink">
                {period(entry)}
                <br />
                {entry.place}
              </dd>
            </div>
            {entry.status && (
              <div>
                <dt className="text-subtle">Status</dt>
                <dd className="flex items-center gap-2 text-ink">
                  <span aria-hidden className="size-2 animate-pulse bg-signal" /> {entry.status}
                </dd>
              </div>
            )}
          </dl>
          {hasNovi && (
            <NoviPerch
              say="Hi, I'm Novi. Scroll, I'll show you around."
              act="hello"
              reverse
              className="absolute right-6 bottom-0 max-md:[--novi:92px] md:right-[430px]"
            />
          )}
        </div>
        <div className="pixel-paper relative overflow-hidden border-y border-rule">
          <PixelCover name={entry.sprite} seed={index + 2} className="block h-[240px] w-full md:h-[360px]" />
        </div>
      </header>

      <div className={cn("wrap pt-16 md:pt-24", !hasNovi && "pb-24")}>
        <p className="max-w-4xl text-[26px] leading-[1.24] tracking-[-0.022em] text-ink md:text-[38px]">{entry.summary}</p>
        <div className="flex flex-wrap items-start justify-between gap-x-10">
          {entry.link && (
            <ButtonLink href={entry.link.href} target="_blank" rel="noopener noreferrer" className="mt-8">
              {entry.link.label} <ArrowUpRightIcon className="size-4 stroke-2" />
            </ButtonLink>
          )}
          {hasNovi && (
            <NoviPerch say="Hiki built me solo. 770+ test files keep me honest." act="proud" reverse className="mt-10 -mb-16 ml-auto" />
          )}
        </div>

        {entry.facts.length > 0 && (
          <dl className="mt-16 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
            {entry.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end border-t border-ink pt-4">
                <dt className="mt-3 max-w-[240px] text-[15.5px] leading-snug text-body">{f.label}</dt>
                <dd className="text-[42px] leading-none font-light tracking-[-0.045em] whitespace-nowrap text-ink md:text-[52px]">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-20">
          {entry.sections.map((section) => (
            <SectionBody key={section.heading} section={section} />
          ))}
          <section className="grid gap-5 border-t border-line py-12 md:grid-cols-[1fr_1.6fr] md:grid-rows-[auto_1fr] md:gap-x-12 md:py-16">
            <h2 className="text-[27px] leading-[1.08] tracking-[-0.03em] text-ink md:text-[34px]">Tools and skills</h2>
            <ul className="flex flex-wrap content-start gap-1.5 md:col-start-2 md:row-span-2 md:row-start-1">
              {entry.stack.map((item) => (
                <Tag key={item}>{item}</Tag>
              ))}
            </ul>
            {hasNovi && <NoviPerch say="That was the tour. More questions? Ask Hiki in the chat." act="party" className={PERCH} />}
          </section>
        </div>
      </div>

      <Link
        href={entryHref(next)}
        data-cursor={next.sprite}
        data-cursor-label="Keep reading"
        className="group pixel-flood block overflow-hidden border-t border-rule bg-hover text-ink hover:text-white focus-visible:text-white"
      >
        <span className="wrap flex items-center justify-between gap-6 py-12 md:py-16">
          <span>
            <span className="block text-[15px]">Next</span>
            <span className="mt-1 block text-[30px] leading-[1.02] tracking-[-0.035em] md:text-[52px]">{next.name}</span>
          </span>
          <span className="bg-white p-3">
            <Sprite name={next.sprite} className="size-14 md:size-20" />
          </span>
        </span>
      </Link>
    </article>
  );
}
