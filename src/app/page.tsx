import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import {
  education,
  entryHref,
  experience,
  highlights,
  languages,
  now,
  period,
  profile,
  projects,
  skills,
} from "@/content/cv";
import { ButtonLink, SectionHeading, Tag } from "@/components/site/primitives";
import { Timeline } from "@/components/work/timeline";

export default function Home() {
  return (
    <>
      <section className="wrap pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <p className="text-[15px] font-semibold text-brand">
              {profile.headline} in {profile.location}
            </p>
            <h1 className="mt-4 font-heading text-[42px] leading-[1.02] font-semibold tracking-[-0.035em] text-ink sm:text-[64px]">
              I&rsquo;m Hiki. I build AI agents that do real work.
            </h1>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-body">{profile.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/#experience">See what I&rsquo;ve done</ButtonLink>
              <ButtonLink variant="secondary" href={`mailto:${profile.email}`}>
                Email me
              </ButtonLink>
            </div>
          </div>
          <Image
            src="/images/hiki-portrait.jpg"
            alt="Portrait of Hikmat Imanov"
            width={600}
            height={600}
            preload
            className="w-[220px] rounded-[28px] md:w-full"
          />
        </div>
        <dl className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-rule bg-rule sm:grid-cols-3">
          {highlights.map((h) => (
            <div key={h.label} className="flex flex-col-reverse justify-end bg-surface p-6">
              <dt className="mt-2 text-[14.5px] leading-snug text-body">{h.label}</dt>
              <dd className="font-heading text-[34px] leading-none font-semibold tracking-[-0.03em] text-ink">
                {h.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="now" className="wrap scroll-mt-28 pb-20 md:pb-28">
        <SectionHeading title="What I'm doing now" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {now.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group flex flex-col rounded-3xl bg-brand-soft p-6 transition-colors hover:bg-brand hover:text-white"
            >
              <h3 className="font-heading text-[21px] leading-tight font-semibold">{item.title}</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed">{item.text}</p>
              <span className="mt-auto flex items-center gap-2 pt-6 text-[14.5px] font-semibold">
                {item.linkLabel} <ArrowRightIcon className="size-4 stroke-2" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap pb-20 md:pb-28">
        <SectionHeading title="Everything at a glance" lead="Pick any line to read the full story." />
        <div className="mt-8">
          <Timeline />
        </div>
      </section>

      <section id="experience" className="wrap scroll-mt-28 pb-20 md:pb-28">
        <SectionHeading title="Experience" lead="Jobs, newest first." />
        <ul className="mt-8 border-t border-line">
          {experience.map((e) => (
            <li key={e.slug} className="border-b border-line">
              <Link href={entryHref(e)} className="group grid gap-2 py-7 md:grid-cols-[200px_1fr_auto] md:gap-8">
                <p className="text-[14px] text-subtle md:pt-1.5">{period(e)}</p>
                <div>
                  <h3 className="font-heading text-[24px] leading-tight font-semibold tracking-[-0.02em] text-ink group-hover:text-brand">
                    {e.name}
                  </h3>
                  <p className="mt-1 text-[15px] font-semibold text-ink">{e.role}</p>
                  <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-body">{e.tagline}</p>
                </div>
                <span className="flex items-center gap-2 self-center text-[14.5px] font-semibold text-ink group-hover:text-brand">
                  Details <ArrowRightIcon className="size-4 stroke-2 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="projects" className="wrap scroll-mt-28 pb-20 md:pb-28">
        <SectionHeading title="Projects" lead="Things I build on my own, from software to hardware." />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={entryHref(p)}
              className="group flex flex-col rounded-3xl border border-rule bg-surface p-6 transition-colors hover:border-ink"
            >
              <p className="text-[13.5px] text-subtle">
                {period(p)}
                {p.status ? ` · ${p.status}` : ""}
              </p>
              <h3 className="mt-3 font-heading text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink group-hover:text-brand">
                {p.name}
              </h3>
              <p className="mt-3 text-[16px] leading-relaxed text-body">{p.tagline}</p>
              <span className="mt-auto flex items-center gap-2 pt-7 text-[14.5px] font-semibold text-ink group-hover:text-brand">
                Read more <ArrowRightIcon className="size-4 stroke-2" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="about" className="wrap scroll-mt-28 pb-20 md:pb-28">
        <SectionHeading title="Skills and education" />
        <div className="mt-8 grid gap-x-10 gap-y-9 md:grid-cols-2">
          {skills.map((group) => (
            <div key={group.label}>
              <h3 className="text-[16px] font-semibold text-ink">{group.label}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <Tag key={item}>{item}</Tag>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-rule bg-surface p-6">
            <h3 className="text-[16px] font-semibold text-ink">Education</h3>
            <p className="mt-3 font-heading text-[21px] leading-snug font-semibold text-ink">{education.degree}</p>
            <p className="mt-2 text-[15px] text-body">{education.school}</p>
            <p className="text-[15px] text-subtle">{education.period}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-body">
              Thesis, grade {education.grade}: {education.thesis}.
            </p>
          </div>
          <div className="rounded-3xl border border-rule bg-surface p-6">
            <h3 className="text-[16px] font-semibold text-ink">Languages</h3>
            <ul className="mt-3 divide-y divide-rule">
              {languages.map((l) => (
                <li key={l.name} className="flex justify-between py-2.5 text-[15.5px]">
                  <span className="text-ink">{l.name}</span>
                  <span className="text-subtle">{l.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
