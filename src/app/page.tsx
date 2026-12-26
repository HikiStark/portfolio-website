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
  type Section,
} from "@/content/cv";
import { ArmHero } from "@/components/pixel/arm-hero";
import { NoviCameo } from "@/components/novi/novi-cameo";
import { PixelCover } from "@/components/pixel/pixel-cover";
import { Sprite } from "@/components/pixel/sprite";
import { ButtonLink, SectionHeading, Tag } from "@/components/site/primitives";
import { LogoMark } from "@/components/site/logo";
import { Steps } from "@/components/work/steps";
import { Timeline } from "@/components/work/timeline";

const STATEMENT =
  "I'm Hiki. I sit down with the people who do the work, build a quick prototype, then ship the system that takes the work off their hands.";

const METHOD: NonNullable<Section["steps"]> = [
  { title: "Listen", scene: "listen", text: "Interview the people who do the work, from the team to the CEO." },
  { title: "Prototype", scene: "prototype", text: "Show a quick interface with example data before anything big gets built." },
  { title: "Build", scene: "build", text: "Ship the real system once it is approved, with tests and a human in control." },
  { title: "Improve", scene: "improve", text: "Turn every correction into evaluation data and new safeguards." },
];

export default function Home() {
  const words = STATEMENT.split(" ");
  return (
    <>
      <section>
        <div className="wrap grid md:grid-cols-[1fr_340px]">
          <h1 className="pt-8 pb-6 text-[clamp(42px,5.1vw,72px)] leading-[0.94] font-light tracking-[-0.045em] text-ink uppercase md:py-9">
            AI agents,
            <br />
            built like <br className="sm:hidden" />
            machines.
          </h1>
          <div className="flex flex-col justify-between gap-6 pb-7 md:border-l md:border-rule md:py-9 md:pl-8">
            <p className="text-[15px] leading-[1.35] tracking-[0.02em] text-ink uppercase">
              <span className="block md:[text-align-last:justify]">Applied AI and full-stack</span>
              <span className="block md:[text-align-last:justify]">engineer based in Munich</span>
            </p>
            <div className="hidden items-start justify-between gap-6 md:flex">
              <LogoMark className="mt-0.5 size-6 text-ink" />
              <p className="max-w-[250px] text-[14.5px] leading-snug text-body md:text-right">
                From the first interview to the backend and the checks that keep agents honest.
              </p>
            </div>
          </div>
        </div>
        <div className="pixel-paper border-y border-rule" data-cursor="none" data-cursor-label="Click: hand me a block">
          <ArmHero className="block h-[360px] w-full md:h-[clamp(400px,calc(100svh-372px),660px)] cursor-crosshair" />
        </div>
        <div className="wrap flex flex-col gap-5 py-6 md:flex-row md:items-center md:gap-8">
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/#projects">See my work</ButtonLink>
            <ButtonLink variant="secondary" href={`mailto:${profile.email}`}>
              Email me
            </ButtonLink>
          </div>
          <p className="max-w-md text-[15px] leading-snug text-body">
            Loose work in, finished work out. I built a real 7-axis arm, so this one follows you too. Click or tap to hand it
            a block.
          </p>
        </div>
      </section>

      <section className="wrap pt-20 pb-24 md:pt-32 md:pb-36" data-cursor="smile">
        <p className="read-along max-w-5xl text-[32px] leading-[1.14] tracking-[-0.03em] text-ink sm:text-[54px]">
          {words.map((w, i) => (
            <span key={i} style={{ "--i": i / words.length } as React.CSSProperties}>
              {w}{" "}
            </span>
          ))}
        </p>
        <dl className="mt-16 grid gap-8 sm:grid-cols-3 md:mt-24">
          {highlights.map((h) => (
            <div key={h.label} className="flex flex-col-reverse justify-end border-t border-ink pt-4">
              <dt className="mt-3 max-w-[260px] text-[15.5px] leading-snug text-body">{h.label}</dt>
              <dd className="text-[52px] leading-none font-light tracking-[-0.045em] text-ink md:text-[72px]">{h.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="now" className="scroll-mt-28 bg-brand text-white" data-dark data-cursor="now">
        <div className="wrap py-20 md:py-28">
          <h2 className="text-[36px] leading-[1.02] tracking-[-0.035em] sm:text-[56px]">What I&rsquo;m doing now</h2>
          <ul className="mt-12 border-t border-white/30">
            {now.map((item) => (
              <li key={item.title} className="border-b border-white/30">
                <Link
                  href={item.href}
                  data-cursor={item.sprite}
                  data-cursor-label={item.linkLabel}
                  className="pixel-flood grid items-center gap-x-8 gap-y-3 overflow-hidden py-7 [--flood:var(--color-ink)] md:grid-cols-[1fr_1fr_auto] md:py-9"
                >
                  <h3 className="text-[26px] leading-[1.08] tracking-[-0.025em] transition-[padding] md:text-[34px] [a:hover_&]:md:pl-6">
                    {item.title}
                  </h3>
                  <p className="max-w-md text-[16.5px] leading-relaxed text-white/85">{item.text}</p>
                  <span className="flex items-center gap-2 text-[15px] font-medium md:pr-6">
                    <span className="md:sr-only">{item.linkLabel}</span> <ArrowRightIcon className="size-5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="projects" className="wrap scroll-mt-28 pt-24 pb-24 md:pt-36 md:pb-32">
        <SectionHeading title="Things I build on my own" lead="From an AI finance and tax agent platform to a robotic arm with its own gearbox." />
        <div className="mt-12 grid gap-x-4 gap-y-14 md:grid-cols-2">
          {projects.map((p, i) => (
            <Link
              key={p.slug}
              href={entryHref(p)}
              data-cursor={p.sprite}
              data-cursor-label="Read the full story"
              className={i === 0 ? "group md:col-span-2" : "group"}
            >
              <div className="pixel-paper relative overflow-hidden border border-rule transition-colors group-hover:border-ink">
                <PixelCover name={p.sprite} seed={i + 2} className={i === 0 ? "block h-[240px] w-full md:h-[400px]" : "block h-[240px] w-full md:h-[300px]"} />
                {p.slug === "notiva" && (
                  <NoviCameo className="pointer-events-none absolute right-[-26px] bottom-0 h-[170px] w-[210px] md:right-[7%] md:h-[270px] md:w-[336px]" />
                )}
              </div>
              <div className={i === 0 ? "mt-5 grid gap-x-8 gap-y-2 md:grid-cols-2" : "mt-5 grid gap-y-2"}>
                <h3 className="text-[28px] leading-[1.05] tracking-[-0.03em] text-ink group-hover:text-brand md:text-[34px]">
                  {p.name}
                </h3>
                <div>
                  <p className="max-w-lg text-[17px] leading-relaxed text-body">{p.tagline}</p>
                  <p className="mt-2 text-[14.5px] text-subtle">
                    {period(p)}
                    {p.status ? `, ${p.status.charAt(0).toLowerCase()}${p.status.slice(1)}` : ""}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="experience" className="wrap scroll-mt-28 pb-24 md:pb-32">
        <SectionHeading title="Where I've worked" lead="Newest first. Every row opens a page with the details." />
        <ul className="mt-12 border-t border-ink">
          {experience.map((e) => (
            <li key={e.slug} className="border-b border-line">
              <Link
                href={entryHref(e)}
                data-cursor={e.sprite}
                data-cursor-label="Open the details"
                className="group pixel-flood grid grid-cols-[56px_1fr] gap-x-5 overflow-hidden py-7 [--flood:var(--color-hover)] md:grid-cols-[84px_1.1fr_1fr_170px] md:items-center md:gap-x-8 md:py-8"
              >
                <Sprite name={e.sprite} className="size-14 transition-transform duration-200 ease-[steps(4)] md:size-[72px] md:group-hover:translate-x-2" />
                <div>
                  <h3 className="text-[25px] leading-[1.06] tracking-[-0.028em] text-ink group-hover:text-brand md:text-[32px]">
                    {e.name}
                  </h3>
                  <p className="mt-1.5 text-[15.5px] text-ink">{e.role}</p>
                </div>
                <p className="col-start-2 mt-2 text-[16px] leading-relaxed text-body md:col-start-auto md:mt-0">{e.tagline}</p>
                <p className="col-start-2 mt-2 text-[14.5px] text-subtle md:col-start-auto md:mt-0 md:pr-4 md:text-right">{period(e)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-24 md:pb-32" data-cursor="clock">
        <SectionHeading title="Everything on one line" lead="What ran when, and what ran in parallel." />
        <div className="mt-12">
          <Timeline />
        </div>
      </section>

      <section className="pixel-paper border-y border-rule" data-cursor="part">
        <div className="wrap py-24 md:py-32">
          <SectionHeading title="How I work" />
          <div className="mt-14">
            <Steps steps={METHOD} />
          </div>
        </div>
      </section>

      <section id="about" className="wrap scroll-mt-28 py-24 md:py-32">
        <div className="grid gap-12 md:grid-cols-[320px_1fr] md:gap-16">
          <Image
            src="/images/hiki-portrait.jpg"
            alt="Portrait of Hikmat Imanov"
            width={600}
            height={600}
            data-cursor="smile"
            data-cursor-label="That's me"
            className="w-[240px] self-start md:w-full"
          />
          <div>
            <SectionHeading title="What I know" lead={profile.intro} />
            <dl className="mt-10 border-t border-line">
              {skills.map((group) => (
                <div key={group.label} className="grid gap-3 border-b border-line py-5 md:grid-cols-[190px_1fr]">
                  <dt className="text-[16px] font-medium text-ink">{group.label}</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <Tag key={item}>{item}</Tag>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
              <div className="grid gap-3 border-b border-line py-5 md:grid-cols-[190px_1fr]" data-cursor="speech">
                <dt className="text-[16px] font-medium text-ink">Languages</dt>
                <dd className="flex flex-wrap gap-x-6 gap-y-1 text-[16px] text-ink">
                  {languages.map((l) => (
                    <span key={l.name}>
                      {l.name} <span className="text-subtle">{l.level}</span>
                    </span>
                  ))}
                </dd>
              </div>
              <div className="grid gap-3 border-b border-line py-5 md:grid-cols-[190px_1fr]" data-cursor="rwu">
                <dt className="text-[16px] font-medium text-ink">Education</dt>
                <dd className="text-[16px] leading-relaxed text-body">
                  <span className="text-ink">{education.degree}</span>
                  <br />
                  {education.school}, {education.period}
                  <br />
                  Thesis, grade {education.grade}: {education.thesis}.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
