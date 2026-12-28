"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import SectionHead from "@/components/home/SectionHead";
import { TranscriptSheet } from "@/components/home/FeatureVisuals";
import {
  PLACEMENT_CUTOFFS,
  SEMESTERS,
  TONE_COLOR,
  buildTranscript,
  divisionFor,
} from "@/components/home/sample-data";
import { SAMPLE_ENGINE } from "@/components/home/sample-engine";
import QuickStatsDistribution from "@/components/analytics/QuickStatsDistribution";

const ALL_SEMESTERS = -1;
const AXIS_MIN = 4;
const AXIS_MAX = 10;

const DIVISION_BANDS = [
  { name: "Third", from: 4, to: 5 },
  { name: "Second", from: 5, to: 6.5 },
  { name: "First Division", from: 6.5, to: 10 },
];

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const EXAM_MONTH_INDEXES = [4, 5, 10, 11]; // May, Jun, Nov, Dec

const TRANSCRIPT_ROWS = buildTranscript();
const LATEST_ROW = TRANSCRIPT_ROWS[TRANSCRIPT_ROWS.length - 1];
const EQUIVALENT_PERCENT = LATEST_ROW.cgpa * 10;
const CURRENT_DIVISION = divisionFor(LATEST_ROW.cgpa);
const SORTED_CUTOFFS = [...PLACEMENT_CUTOFFS].sort((a, b) => a - b);

let totalCredits = 0;
let totalQualityPoints = 0;
for (const row of TRANSCRIPT_ROWS) {
  totalCredits += row.credits;
  totalQualityPoints += row.quality;
}

// Second year totals (Sem 3 and Sem 4)
const secondYearSubjects = [...SEMESTERS[2], ...SEMESTERS[3]];
let offeredCredits = 0;
let earnedCredits = 0;
for (const subject of secondYearSubjects) {
  offeredCredits += subject.credits;
  if (subject.grade !== "F") {
    earnedCredits += subject.credits;
  }
}
const neededCredits = Math.ceil(offeredCredits / 2);

const semesterTabs = [{ index: ALL_SEMESTERS, label: "All" }];
for (let i = 0; i < TRANSCRIPT_ROWS.length; i++) {
  semesterTabs.push({ index: i, label: TRANSCRIPT_ROWS[i].label });
}

const creditBars: boolean[] = [];
for (let i = 0; i < offeredCredits; i++) {
  creditBars.push(i < earnedCredits);
}

function getAxisPercent(cgpa: number): string {
  const percent = ((cgpa - AXIS_MIN) / (AXIS_MAX - AXIS_MIN)) * 100;
  return `${percent}%`;
}

function SectionQuestion({ title, note }: { title: string; note: string }) {
  return (
    <div>
      <h3 className="text-xl font-semibold tracking-tight text-foreground">{title}</h3>
      <p className="mt-2 max-w-xs text-sm leading-6 text-foreground-secondary">{note}</p>
    </div>
  );
}

const INLINE_LINK =
  "text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:text-gold hover:decoration-gold";
const ROW_CLASS =
  "grid grid-cols-1 gap-8 border-t border-border py-12 sm:py-16 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14 lg:py-9";
const HALF_CLASS =
  "flex min-w-0 flex-col gap-7 border-t border-border py-12 sm:py-16 lg:border-t-0 lg:py-9";
// Show only the unboxed grade distribution donut from QuickStatsDistribution
const DONUT_ONLY_CLASS =
  "[&_.home-panel]:border-0! [&_.home-panel]:bg-transparent! [&_.home-panel]:shadow-none! [&_.home-panel]:p-0! [&_section>div>div:first-child]:hidden [&_section>div>div:last-child]:col-span-5! [&_section>div>div:last-child]:border-0! [&_section>div>div:last-child]:pl-0!";

export default function FeaturesSection() {
  const [selectedSemester, setSelectedSemester] = useState(ALL_SEMESTERS);
  const isAllSemesters = selectedSemester === ALL_SEMESTERS;

  const activeRow = isAllSemesters ? LATEST_ROW : TRANSCRIPT_ROWS[selectedSemester];
  const visibleSubjects = SAMPLE_ENGINE.subjectResults.filter((subject) => {
    if (isAllSemesters) return true;
    return Number(subject.semester) === selectedSemester + 1;
  });

  const headlineStats = isAllSemesters
    ? [
        { label: "CGPA", value: LATEST_ROW.cgpa.toFixed(2) },
        { label: "Equivalent", value: `${EQUIVALENT_PERCENT.toFixed(1)}%` },
      ]
    : [
        { label: "SGPA", value: activeRow.sgpa.toFixed(2) },
        { label: "CGPA", value: activeRow.cgpa.toFixed(2) },
      ];

  const displayedPoints = isAllSemesters ? totalQualityPoints : activeRow.quality;
  const displayedCredits = isAllSemesters ? totalCredits : activeRow.credits;
  const isPromoted = earnedCredits >= neededCredits;

  return (
    <section id="engine" className="w-full">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-12">
        <SectionHead
          kicker="The engine"
          title="Not a marks table. A reading of the ordinance."
          desc="The engine computes the things a marksheet never tells you, each result badged verified where the ordinance is confirmed, labelled published where it is not."
        />

        <div className="mt-14 lg:mt-8">
          {/* Score and grade distribution */}
          <div className={ROW_CLASS}>
            <div>
              <SectionQuestion
                title="What did I score?"
                note="Each subject is weighted by its credits. Pick a semester to see its grades."
              />
              <dl className="tnum mt-6 flex gap-8">
                {headlineStats.map((stat, index) => (
                  <div key={stat.label}>
                    <dt className="font-mono text-xs text-foreground-muted">{stat.label}</dt>
                    <dd
                      className={`mt-1 text-4xl font-semibold tracking-[-0.04em] ${
                        index === 0 ? "text-gold-bright" : "text-foreground"
                      }`}
                    >
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="tnum mt-3 font-mono text-[11px] leading-5 text-foreground-muted">
                {displayedPoints} points ÷ {displayedCredits} credits
                <br />
                Sample data · Ord. 11, Cl. 13
              </p>
            </div>

            <div className="min-w-0">
              <div className="flex gap-6 border-b border-border" role="group" aria-label="Sample semester">
                {semesterTabs.map((tab) => {
                  const isActive = tab.index === selectedSemester;
                  return (
                    <button
                      key={tab.index}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedSemester(tab.index)}
                      className={`-mb-px border-b-2 pb-2 font-mono text-xs transition-colors ${
                        isActive
                          ? "border-gold text-foreground"
                          : "border-transparent text-foreground-muted hover:text-foreground-secondary"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Key restarts chart animation on semester switch */}
              <div key={selectedSemester} className={`mt-5 min-h-116 sm:min-h-66 ${DONUT_ONLY_CLASS}`}>
                <QuickStatsDistribution
                  subjectResults={visibleSubjects}
                  totalSubjects={visibleSubjects.length}
                />
              </div>

              <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-4 sm:grid-cols-4">
                {isAllSemesters
                  ? TRANSCRIPT_ROWS.map((row) => (
                      <li key={row.label}>
                        <p className="text-xs text-foreground-secondary">{row.label}</p>
                        <p className="tnum mt-1 flex items-baseline gap-2">
                          <span className="text-base font-semibold text-foreground">
                            {row.sgpa.toFixed(2)}
                          </span>
                          <span className="font-mono text-[11px] text-foreground-muted">
                            {row.credits} credits
                          </span>
                        </p>
                      </li>
                    ))
                  : SEMESTERS[selectedSemester].map((subject) => (
                      <li key={subject.code} className="min-w-0">
                        <p className="truncate text-xs text-foreground-secondary" title={subject.name}>
                          {subject.name}
                        </p>
                        <p className="tnum mt-1 flex items-baseline gap-2">
                          <span
                            className="text-base font-semibold"
                            style={{ color: TONE_COLOR[subject.tone] }}
                          >
                            {subject.grade}
                          </span>
                          <span className="font-mono text-[11px] text-foreground-muted">
                            {subject.credits} × {subject.gradePoints} = {subject.credits * subject.gradePoints}
                          </span>
                        </p>
                      </li>
                    ))}
              </ul>
            </div>
          </div>

          {/* Standing and promotion side by side on desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-14 lg:border-t lg:border-border">
            <div className={HALF_CLASS}>
              <SectionQuestion
                title="Where does that put me?"
                note="Divisions come from Ord. 11, Clause 13. Placement cutoffs are common recruiter benchmarks, not university rules."
              />
              <div>
                <div className="flex font-mono text-[11px] text-foreground-muted" aria-hidden="true">
                  {DIVISION_BANDS.map((band) => {
                    const widthPercent = ((band.to - band.from) / (AXIS_MAX - AXIS_MIN)) * 100;
                    const isCurrent = band.name === CURRENT_DIVISION;
                    return (
                      <span
                        key={band.name}
                        className={`truncate ${isCurrent ? "text-gold" : ""}`}
                        style={{ width: `${widthPercent}%` }}
                      >
                        {band.name}
                      </span>
                    );
                  })}
                </div>
                <div
                  className="relative mt-4 h-px bg-border-strong"
                  role="img"
                  aria-label={`CGPA ${LATEST_ROW.cgpa.toFixed(2)}, ${CURRENT_DIVISION}, ${EQUIVALENT_PERCENT.toFixed(1)} percent equivalent`}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: getAxisPercent(LATEST_ROW.cgpa) }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="absolute -top-px h-0.75 bg-gold"
                  />
                  {DIVISION_BANDS.map((band) => (
                    <span
                      key={band.name}
                      className="absolute -top-3 h-3 w-px bg-foreground-muted"
                      style={{ left: getAxisPercent(band.from) }}
                    />
                  ))}
                  {SORTED_CUTOFFS.map((cutoff) => (
                    <span
                      key={cutoff}
                      className="absolute top-0 h-3 w-px bg-foreground-muted"
                      style={{ left: getAxisPercent(cutoff / 10) }}
                    />
                  ))}
                  <span
                    className="absolute -top-1.25 size-2.75 -translate-x-1/2 rounded-full bg-gold-bright"
                    style={{ left: getAxisPercent(LATEST_ROW.cgpa) }}
                  />
                </div>
                <div className="relative mt-5 h-4 font-mono text-[11px] text-foreground-muted" aria-hidden="true">
                  {SORTED_CUTOFFS.map((cutoff) => (
                    <span
                      key={cutoff}
                      className="absolute -translate-x-1/2"
                      style={{ left: getAxisPercent(cutoff / 10) }}
                    >
                      {cutoff}%
                    </span>
                  ))}
                </div>
                <p className="mt-6 text-sm leading-6 text-foreground-secondary">
                  CGPA {LATEST_ROW.cgpa.toFixed(2)} is {EQUIVALENT_PERCENT.toFixed(1)}% equivalent:{" "}
                  {CURRENT_DIVISION}, and above all four cutoffs.
                </p>
              </div>
            </div>

            <div className={HALF_CLASS}>
              <SectionQuestion
                title="Am I through to next year?"
                note="You need half of the year's credits (Ord. 11, Clause 11.3(v)). Backlogs go to the matching odd or even exam window."
              />
              <div>
                <p className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-foreground-secondary">
                  <span>
                    {earnedCredits} of {offeredCredits} credits cleared, {neededCredits} needed
                  </span>
                  <span className="font-mono font-bold tracking-wider text-grade-excellent">
                    {isPromoted ? "PROMOTED" : "AT RISK"}
                  </span>
                </p>
                <div className="relative mt-3 flex gap-0.75" aria-hidden="true">
                  {creditBars.map((isEarned, index) => (
                    <span
                      key={index}
                      className={`h-5 flex-1 ${isEarned ? "bg-grade-excellent/70" : "bg-border-strong"}`}
                    />
                  ))}
                  <span
                    className="absolute -bottom-2 -top-2 w-0.5 bg-foreground"
                    style={{ left: `${(neededCredits / offeredCredits) * 100}%` }}
                  />
                </div>

                <ol
                  className="mt-12 grid grid-cols-12 gap-0.75 text-center font-mono text-[11px]"
                  aria-label="Reappear windows: even papers in May and June, odd papers in November and December"
                >
                  {MONTHS.map((month, index) => {
                    const isExamMonth = EXAM_MONTH_INDEXES.includes(index);
                    return (
                      <li
                        key={index}
                        className={`border-t-2 pt-2 ${
                          isExamMonth
                            ? "border-cat-teal text-cat-teal"
                            : "border-border text-foreground-muted"
                        }`}
                      >
                        {month}
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-2 grid grid-cols-12 font-mono text-[11px] text-foreground-secondary" aria-hidden="true">
                  <span className="col-span-3 col-start-5 whitespace-nowrap">even papers</span>
                  <span className="col-span-3 col-start-10 whitespace-nowrap text-right">odd papers</span>
                </div>
              </div>
            </div>
          </div>

          {/* PDF export preview */}
          <div className={ROW_CLASS}>
            <SectionQuestion
              title="Can I take it with me?"
              note="Per-semester grade sheets plus a single-page transcript across every cleared semester. Generated entirely in your browser, never on a server."
            />
            <TranscriptSheet />
          </div>
        </div>

        {/* Links to additional app tools */}
        <div className="flex flex-col gap-3 border-t border-border py-6 text-sm leading-6 text-foreground-secondary lg:flex-row lg:items-baseline lg:justify-between lg:gap-10">
          <p>
            <span className="font-semibold text-foreground">Also inside:</span>{" "}
            <Link href="/dashboard/analytics" className={INLINE_LINK}>
              SGPA trend
            </Link>
            ,{" "}
            <Link href="/dashboard/analytics" className={INLINE_LINK}>
              internal vs external marks
            </Link>
            , a target CGPA simulator and{" "}
            <Link href="/notices" className={INLINE_LINK}>
              GGSIPU circulars
            </Link>
            .
          </p>
          <Link href="/simulator" className="shrink-0 font-semibold text-gold hover:underline">
            Try the simulator <span aria-hidden="true">→</span>
          </Link>
        </div>

        <p className="border-t border-border pt-6 text-sm leading-6 text-foreground-muted">
          Separate verified frameworks for MBBS, BPT, BHMS, BAMS and BASLP. Anything unverified is
          rendered as published, with raw marks clearly labelled. Works across affiliated institutes.
        </p>
      </div>
    </section>
  );
}
