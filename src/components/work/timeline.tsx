import Link from "next/link";
import { entries, entryHref, period, type Entry } from "@/content/cv";
import { cn } from "@/lib/utils";

const FIRST_YEAR = 2019;

/** Months since January of the first year on the axis. */
function offset(value: string) {
  const [year, month] = value.split("-").map(Number);
  return (year - FIRST_YEAR) * 12 + month - 1;
}

/** One picture of everything: what ran when, and what ran in parallel. */
export function Timeline() {
  const dated = entries.filter((e): e is Entry & { start: string } => Boolean(e.start));
  const lastYear = Math.max(...dated.map((e) => Number((e.end ?? e.start).slice(0, 4))), new Date().getFullYear());
  const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
  const months = years.length * 12;
  // Ongoing work first, then by when it ended.
  const sorted = [...dated].sort(
    (a, b) => (b.end ?? "9999").localeCompare(a.end ?? "9999") || b.start.localeCompare(a.start),
  );

  const bar = (e: Entry & { start: string }) => {
    const start = offset(e.start);
    const end = e.end ? offset(e.end) + 1 : months;
    return { left: `${(start / months) * 100}%`, width: `${((end - start) / months) * 100}%` };
  };

  return (
    <div>
      <div className="flex gap-5 text-[13px] text-body">
        <span className="flex items-center gap-2">
          <span className="size-3 bg-ink" /> Jobs
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 bg-signal" /> Own projects
        </span>
      </div>

      <div className="mt-5 md:grid md:grid-cols-[250px_1fr] md:gap-4">
        <span className="hidden md:block" />
        <div aria-hidden className="flex text-[11.5px] text-subtle tabular-nums sm:text-[12.5px]">
          {years.map((y) => (
            <span key={y} className="flex-1 border-l border-rule pl-1">
              <span className="sm:hidden">&rsquo;{String(y).slice(2)}</span>
              <span className="hidden sm:inline">{y}</span>
            </span>
          ))}
        </div>
      </div>

      <ul className="mt-2">
        {sorted.map((e) => (
          <li key={e.slug}>
            <Link
              href={entryHref(e)}
              data-cursor={e.sprite}
              data-cursor-label={period(e)}
              className="group block border-t border-rule py-3 hover:bg-hover md:grid md:grid-cols-[250px_1fr] md:items-center md:gap-4"
            >
              <span className="flex items-baseline justify-between gap-3 md:block">
                <span className="block text-[16px] text-ink group-hover:text-brand">{e.name}</span>
                <span className="block shrink-0 text-[13px] text-subtle">{period(e)}</span>
              </span>
              <span className="pixel-bar relative mt-1.5 block h-[21px] bg-rule/70 md:mt-0">
                <span
                  className={cn("absolute inset-y-0", e.kind === "projects" ? "bg-signal" : "bg-ink group-hover:bg-brand")}
                  style={bar(e)}
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
