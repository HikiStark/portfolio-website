import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { entries, entryHref, period, type Entry, type Section } from "@/content/cv";
import { ButtonLink, Tag } from "@/components/site/primitives";
import { cn } from "@/lib/utils";

function SectionBody({ section }: { section: Section }) {
  return (
    <div className="grid gap-4 border-t border-line py-10 md:grid-cols-[260px_1fr] md:gap-10">
      <h2 className="font-heading text-[22px] leading-tight font-semibold tracking-[-0.015em] text-ink">
        {section.heading}
      </h2>
      <div className="space-y-4">
        {section.text?.map((t) => (
          <p key={t} className="max-w-2xl text-[17px] leading-relaxed text-body">
            {t}
          </p>
        ))}
        {section.points && (
          <ul className="max-w-2xl space-y-3">
            {section.points.map((p) => (
              <li key={p} className="flex gap-3 text-[17px] leading-relaxed text-body">
                <span aria-hidden className="mt-[11px] size-1.5 shrink-0 rounded-full bg-brand" />
                {p}
              </li>
            ))}
          </ul>
        )}
        {section.steps && (
          <ol
            className={cn(
              "grid gap-3 sm:grid-cols-2",
              section.steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
            )}
          >
            {section.steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-rule bg-surface p-4">
                <span className="flex size-7 items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-white">
                  {i + 1}
                </span>
                <p className="mt-3 text-[15.5px] font-semibold text-ink">{step.title}</p>
                {step.text && <p className="mt-1 text-[14.5px] leading-snug text-body">{step.text}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export function EntryPage({ entry }: { entry: Entry }) {
  const index = entries.findIndex((e) => e.slug === entry.slug);
  const previous = entries[(index - 1 + entries.length) % entries.length];
  const next = entries[(index + 1) % entries.length];
  const back = entry.kind === "experience" ? "All experience" : "All projects";

  return (
    <article className="wrap pt-10 pb-20">
      <Link
        href={`/#${entry.kind}`}
        className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-body hover:text-ink"
      >
        <ArrowLeftIcon className="size-4 stroke-2" /> {back}
      </Link>

      <header className="mt-10">
        {entry.status && (
          <p className="mb-4 inline-block rounded-full bg-brand-soft px-3 py-1.5 text-[13px] font-semibold text-brand">
            {entry.status}
          </p>
        )}
        <h1 className="font-heading text-[40px] leading-[1.04] font-semibold tracking-[-0.03em] text-ink sm:text-[60px]">
          {entry.name}
        </h1>
        <p className="mt-3 text-[18px] font-semibold text-ink">{entry.role}</p>
        <p className="mt-1 text-[15px] text-subtle">
          {period(entry)} · {entry.place}
        </p>
        <p className="mt-7 max-w-2xl text-[20px] leading-relaxed text-body">{entry.summary}</p>
        {entry.link && (
          <ButtonLink
            variant="secondary"
            href={entry.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6"
          >
            {entry.link.label} <ArrowUpRightIcon className="size-4 stroke-2" />
          </ButtonLink>
        )}
      </header>

      {entry.facts.length > 0 && (
        <dl className="mt-12 flex flex-wrap gap-px overflow-hidden rounded-3xl border border-rule bg-rule">
          {entry.facts.map((f) => (
            <div key={f.label} className="flex min-w-[210px] flex-1 flex-col-reverse justify-end bg-surface p-6">
              <dt className="mt-2 text-[14.5px] leading-snug text-body">{f.label}</dt>
              <dd className="font-heading text-[32px] leading-none font-semibold tracking-[-0.03em] text-ink">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-14">
        {entry.sections.map((section) => (
          <SectionBody key={section.heading} section={section} />
        ))}
        <div className="grid gap-4 border-t border-line py-10 md:grid-cols-[260px_1fr] md:gap-10">
          <h2 className="font-heading text-[22px] leading-tight font-semibold text-ink">Tools and skills</h2>
          <ul className="flex flex-wrap gap-2">
            {entry.stack.map((item) => (
              <Tag key={item}>{item}</Tag>
            ))}
          </ul>
        </div>
      </div>

      <nav aria-label="More work" className="grid gap-4 sm:grid-cols-2">
        <Link href={entryHref(previous)} className="group rounded-3xl border border-rule bg-surface p-5 hover:border-ink">
          <span className="flex items-center gap-2 text-[13.5px] text-subtle">
            <ArrowLeftIcon className="size-4" /> Previous
          </span>
          <span className="mt-1 block text-[17px] font-semibold text-ink group-hover:text-brand">{previous.name}</span>
        </Link>
        <Link
          href={entryHref(next)}
          className="group rounded-3xl border border-rule bg-surface p-5 text-right hover:border-ink"
        >
          <span className="flex items-center justify-end gap-2 text-[13.5px] text-subtle">
            Next <ArrowRightIcon className="size-4" />
          </span>
          <span className="mt-1 block text-[17px] font-semibold text-ink group-hover:text-brand">{next.name}</span>
        </Link>
      </nav>
    </article>
  );
}
