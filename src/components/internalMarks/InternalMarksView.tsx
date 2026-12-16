"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ClipboardCheck, Search } from "lucide-react";
import Chip from "@/components/analytics/Chip";
import type { StdIM } from "@/types/internalMarks";

const HEADERS = ["Sem", "Code", "Paper", "Max Marks", "Internal Marks"];
const CENTERED = ["Sem", "Max Marks", "Internal Marks"];

function formatMarksCell(marks: StdIM["marks"], maxmarks: number): { label: string; className: string } {
  if (marks === null || marks === undefined || String(marks).trim() === "") {
    return { label: "Not Submitted", className: "font-mono text-xs text-foreground-muted italic" };
  }
  const num = Number(marks);
  if (!Number.isFinite(num)) {
    return { label: String(marks), className: "font-mono text-xs font-semibold text-foreground" };
  }
  if (num < 0) {
    return { label: "Absent", className: "font-mono text-xs font-semibold text-grade-fail" };
  }
  if (num <= maxmarks) {
    return { label: String(num), className: "font-mono text-xs font-bold text-foreground tnum" };
  }
  return { label: "–", className: "font-mono text-xs text-foreground-muted" };
}

// Internal Marks view
export default function InternalMarksView({ marks }: { marks: StdIM[] }) {
  const [query, setQuery] = useState("");

  const student = marks[0];
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return marks;
    return marks.filter((m) =>
      [m.nrollno, m.stname, m.papercode, m.papername, String(m.euno)].some((v) =>
        v?.toLowerCase().includes(q)
      )
    );
  }, [marks, query]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main id="main-content" className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:py-12">
        <header>
          <Chip tone="gold">
            <ClipboardCheck size={12} aria-hidden="true" />
            Internal Marks · IM
          </Chip>

          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
            Internal Assessment Marks
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Your submitted internal assessment and NUES marks, pulled from the university exam portal.
          </p>

          {student && (
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border bg-surface px-4 py-3 font-mono text-xs">
              <div>
                <span className="text-foreground-muted">Student: </span>
                <span className="font-semibold text-foreground">{student.stname}</span>
              </div>
              <div>
                <span className="text-foreground-muted">Enrollment: </span>
                <span className="font-semibold text-foreground">{student.nrollno}</span>
              </div>
            </div>
          )}
        </header>

        {/* Search */}
        <div className="home-panel flex items-center gap-2.5 px-4 py-3">
          <Search size={14} className="shrink-0 text-foreground-muted" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by code, paper, or semester…"
            aria-label="Search internal marks"
            className="w-full bg-transparent font-mono text-xs text-foreground placeholder:text-foreground-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="shrink-0 cursor-pointer rounded-md px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-foreground"
            >
              Clear
            </button>
          )}
          <span className="shrink-0 font-mono text-[10px] text-foreground-muted">
            {rows.length} / {marks.length}
          </span>
        </div>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="home-panel overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-tight">
              Subjects
              <span className="ml-3 font-mono text-xs font-normal text-foreground-muted">
                {rows.length} {rows.length === 1 ? "paper" : "papers"}
              </span>
            </h2>
            <p className="font-mono text-[10px] italic text-foreground-muted sm:hidden">
              Scroll sideways →
            </p>
          </div>

          {rows.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-foreground-secondary">
              {marks.length === 0
                ? "No internal marks are available right now."
                : `No papers match “${query}”.`}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <caption className="sr-only">Internal assessment marks</caption>
                <thead>
                  <tr className="border-b border-border bg-surface-deep">
                    {HEADERS.map((h) => (
                      <th
                        key={h}
                        className={`whitespace-nowrap px-3 py-3 sm:px-4 font-mono text-[10px] font-bold uppercase tracking-widest ${
                          h === "Code" ? "text-gold" : "text-foreground-secondary"
                        } ${CENTERED.includes(h) ? "text-center" : "text-left"}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, i) => {
                    const markDisplay = formatMarksCell(row.marks, row.maxmarks);
                    return (
                      <tr
                        key={`${row.nrollno}-${row.papercode}-${row.euno}-${i}`}
                        className="border-b border-border transition-colors hover:bg-surface-elevated/60"
                      >
                        <td className="whitespace-nowrap px-3 py-3 sm:px-4 align-middle text-center font-mono text-xs text-foreground-secondary">
                          {row.euno}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 sm:px-4 align-middle font-mono text-xs font-bold text-gold">
                          {row.papercode}
                        </td>
                        <td className="min-w-44 px-3 py-3 sm:min-w-0 sm:px-4 align-middle text-sm text-foreground">
                          {row.papername}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 sm:px-4 align-middle text-center font-mono text-xs text-foreground-secondary tnum">
                          {row.maxmarks === 0 ? "–" : row.maxmarks}
                        </td>
                        <td className={`whitespace-nowrap px-3 py-3 sm:px-4 align-middle text-center ${markDisplay.className}`}>
                          {markDisplay.label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.section>

        {/* Bottom navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 font-mono text-xs text-foreground-muted">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>

          <Link href="/calculations" className="transition-colors hover:text-gold">
            How Calculations Work
          </Link>
        </div>
      </main>
    </div>
  );
}
