import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";

interface Notice { title: string; url: string; }
interface Props { notices?: Notice[]; }

const CIRC_CATS = [
  { label: "Results declared", dot: "bg-grade-excellent" },
  { label: "Date sheets", dot: "bg-chart-cyan" },
  { label: "Inspection schedules", dot: "bg-gold" },
];

export default function CoverageSection({ notices = [] }: Props) {
  const feed = notices.slice(0, 5);

  return (
    <section id="coverage" className="relative w-full border-y border-border bg-surface/40">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Circulars */}
        <div className="home-panel p-6 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:gap-14">
            <div>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
                <span className="font-semibold text-gold">Live feed</span>
                <span className="text-foreground-muted">Synced every 15 min · ISR</span>
              </p>
              <h3 className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl">
                Circulars, date-sheets and notices, checked every 15 minutes.
              </h3>
              <p className="mt-4 max-w-lg text-base leading-7 text-foreground-secondary">
                Result declarations, end-term date-sheets and script-inspection schedules, straight from ipu.ac.in with keyword search and category filters.
              </p>
              <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-foreground-secondary">
                {CIRC_CATS.map((category) => (
                  <li key={category.label} className="inline-flex items-center gap-2">
                    <span className={`size-1.5 rounded-full ${category.dot}`} aria-hidden="true" />
                    {category.label}
                  </li>
                ))}
                <li className="inline-flex items-center gap-2">
                  <Search size={12} aria-hidden="true" />
                  Keyword search
                </li>
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/notices" className="group inline-flex items-center justify-center gap-2 rounded-md border border-gold-bright/40 bg-linear-to-b from-gold-bright to-gold px-6 py-3 font-mono text-[13px] font-semibold whitespace-nowrap text-background shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_1px_2px_rgba(0,0,0,0.5)] transition-[filter,transform,color,border-color] duration-200 hover:brightness-110 active:scale-[0.98]">
                  Browse all circulars
                  <ArrowUpRight size={14} aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <span className="text-xs text-foreground-muted">No login required · Direct from ipu.ac.in</span>
              </div>
            </div>

            {feed.length > 0 && (
              <ul className="divide-y divide-border border-y border-border" aria-label="Latest circulars">
                {feed.map((notice, index) => (
                  <li key={`${index}-${notice.title}`}>
                    <a
                      href={notice.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-3 py-4 text-sm leading-6 text-foreground-secondary transition-colors hover:text-foreground"
                    >
                      <span className="min-w-0 flex-1">{notice.title}</span>
                      <ArrowUpRight size={14} className="mt-1.5 shrink-0 text-foreground-muted transition-colors group-hover:text-gold" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
