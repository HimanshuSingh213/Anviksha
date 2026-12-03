"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Layers,
  Plus,
  RotateCcw,
  Target,
  Trash2,
} from "lucide-react";
import SimulatorChart from "./SimulatorChart";
import {
  MAX_SEMESTERS,
  calculateSimulation,
  getInitialSemesters,
  getNextSemesterDefaults,
  type SemesterRow,
} from "./simulator-math";
import type { EngineResult } from "@/types/result";

const TARGET_PRESETS = ["6.5", "7.5", "8.0", "8.5", "9.0"];

export default function SimulatorView({ engine }: { engine: EngineResult | null }) {
  const [rows, setRows] = useState<SemesterRow[]>(() => getInitialSemesters(engine));
  const [targetCgpa, setTargetCgpa] = useState("8.0");

  // Fill from logged-in results if Zustand hydrates after mount
  useEffect(() => {
    if (engine) {
      setRows((prev) => (prev.length === 0 ? getInitialSemesters(engine) : prev));
    }
  }, [engine]);

  const summary = useMemo(() => calculateSimulation(rows, targetCgpa), [rows, targetCgpa]);
  const canAdd = rows.length < MAX_SEMESTERS;

  const addSemester = () => {
    if (!canAdd) return;
    const { semester, credits } = getNextSemesterDefaults(rows);
    setRows((prev) => [
      ...prev,
      { id: `sem-${Date.now()}-${prev.length}`, semester, sgpa: "", credits },
    ]);
  };

  const updateRow = (id: string, field: "sgpa" | "credits", value: string) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value, fromResult: false } : row))
    );
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const isTargetReachable = summary.requiredSgpa !== null && summary.requiredSgpa <= 10;
  const isTargetSecured = summary.requiredSgpa !== null && summary.requiredSgpa <= 0;
  const isTargetMatched = summary.targetDiff !== null && summary.targetDiff >= 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main id="main-content" className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:py-12">
        <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-gold">
              <Layers size={13} aria-hidden="true" />
              Ordinance 11 · Clause 13
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Semester &amp; CGPA Simulator
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-foreground-secondary">
              Add semesters with SGPA and credits, or leave upcoming semesters blank to calculate the SGPA needed for your target CGPA.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {engine ? (
              <button
                type="button"
                onClick={() => setRows(getInitialSemesters(engine))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-gold-border/70 bg-gold-surface px-3.5 py-2 font-mono text-xs font-semibold text-gold transition-colors hover:border-gold"
              >
                <RotateCcw size={13} aria-hidden="true" />
                Reset to My Results
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3.5 py-2 font-mono text-xs font-semibold text-foreground-secondary transition-colors hover:border-gold-border hover:text-gold"
              >
                Sign in to auto-fill
              </Link>
            )}

            <Link
              href={engine ? "/dashboard" : "/"}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3.5 py-2 font-mono text-xs font-semibold text-foreground-secondary transition-colors hover:text-foreground"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              {engine ? "Dashboard" : "Home"}
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: 3D Visual Semester Stack */}
          <section className="lg:col-span-7">
            <div className="home-panel p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-semibold text-foreground">Semester Stack</h2>
                  <span className="rounded-md border border-border-strong bg-surface-elevated px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground-secondary tnum">
                    {rows.length} / {MAX_SEMESTERS}
                  </span>
                </div>

                {rows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRows([])}
                    className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-medium text-foreground-muted transition-colors hover:text-grade-fail"
                  >
                    <Trash2 size={12} aria-hidden="true" />
                    Clear stack
                  </button>
                )}
              </div>

              {rows.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border-strong bg-surface-deep/85 p-8 text-center shadow-[inset_0_4px_14px_rgba(0,0,0,0.22)]">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-border-strong bg-surface-elevated text-gold shadow-[0_5px_0_var(--border-strong),inset_0_1px_0_var(--panel-highlight)]">
                    <Layers size={20} aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-foreground">
                    Semester stack is empty
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-foreground-secondary">
                    Add up to {MAX_SEMESTERS} semesters. Fill SGPA for completed semesters or leave upcoming ones blank to calculate your required score.
                  </p>
                  <button
                    type="button"
                    onClick={addSemester}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-foreground bg-foreground px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-background shadow-[0_4px_0_var(--border-strong)] transition-all hover:-translate-y-0.5 active:translate-y-0.75 active:shadow-[0_1px_0_var(--border-strong)]"
                  >
                    <Plus size={14} aria-hidden="true" />
                    Add Semester
                  </button>
                </div>
              ) : (
                <div className="relative rounded-2xl border border-border-strong bg-surface-deep/80 p-3.5 sm:p-4 shadow-[inset_0_4px_14px_rgba(0,0,0,0.18)]">
                  <div className="space-y-4">
                    <AnimatePresence initial={false}>
                      {rows.map((row) => {
                        const isBlank = row.sgpa.trim() === "";
                        const numSgpa = Number(row.sgpa);
                        const badSgpa = !isBlank && (!Number.isFinite(numSgpa) || numSgpa < 0 || numSgpa > 10);
                        const numCredits = Number(row.credits);
                        const badCredits = row.credits.trim() !== "" && (!Number.isFinite(numCredits) || numCredits <= 0);

                        const cardStyle = isBlank
                          ? "border-dashed border-gold-border bg-surface-soft shadow-[0_5px_0_0_var(--gold-border),0_12px_20px_-8px_rgba(201,169,97,0.22),inset_0_1px_0_var(--panel-highlight)] hover:shadow-[0_8px_0_0_var(--gold-border),0_16px_24px_-8px_rgba(201,169,97,0.28)]"
                          : `border-border-strong bg-surface-elevated shadow-[0_6px_0_0_var(--border-strong),0_12px_20px_-8px_rgba(0,0,0,0.32),inset_0_1px_0_var(--panel-highlight)] hover:shadow-[0_9px_0_0_var(--border-strong),0_16px_26px_-8px_rgba(0,0,0,0.38)] ${
                              row.fromResult ? "border-l-4 border-l-gold" : ""
                            }`;

                        const badgeText =
                          isBlank && summary.requiredSgpa !== null && summary.requiredSgpa > 0 && summary.requiredSgpa <= 10
                            ? `Need ${summary.requiredSgpa.toFixed(2)}`
                            : "Upcoming";

                        return (
                          <motion.div
                            key={row.id}
                            initial={{ opacity: 0, y: -10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.16, ease: "easeOut" }}
                            className={`relative rounded-xl border p-3.5 sm:p-4 transition-all duration-150 hover:-translate-y-1 ${cardStyle}`}
                          >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex items-center justify-between gap-2 sm:justify-start">
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex min-w-16 items-center justify-center rounded-lg border border-border-strong bg-surface px-2.5 py-1 font-mono text-xs font-bold text-foreground tnum shadow-[0_2px_0_var(--border-strong)]">
                                    Sem {row.semester}
                                  </span>
                                  {row.fromResult && (
                                    <span className="rounded-md border border-gold-border/60 bg-gold-surface px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-gold">
                                      Result
                                    </span>
                                  )}
                                  {isBlank && (
                                    <span className="rounded-md border border-gold-border bg-gold-surface px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                                      {badgeText}
                                    </span>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeRow(row.id)}
                                  aria-label={`Remove Sem ${row.semester}`}
                                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-muted transition-colors hover:bg-grade-fail-surface hover:text-grade-fail sm:hidden"
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                </button>
                              </div>

                              <div className="flex items-center gap-2.5 sm:gap-3">
                                <label className="flex flex-1 flex-col gap-1 sm:w-32 sm:flex-none">
                                  <span className="font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
                                    SGPA <span className="opacity-70">(opt.)</span>
                                  </span>
                                  <input
                                    type="number"
                                    step="any"
                                    min="0"
                                    max="10"
                                    inputMode="decimal"
                                    placeholder="Blank = solve"
                                    value={row.sgpa}
                                    onChange={(e) => updateRow(row.id, "sgpa", e.target.value)}
                                    className={`w-full rounded-lg border bg-surface-deep/80 px-2.5 py-1.5 font-mono text-sm font-semibold text-foreground tnum shadow-[inset_0_2px_5px_rgba(0,0,0,0.14)] outline-none transition-colors placeholder:text-xs placeholder:font-normal placeholder:text-foreground-muted/70 focus:border-gold ${
                                      badSgpa ? "border-grade-fail" : "border-border-strong"
                                    }`}
                                  />
                                </label>

                                <label className="flex w-24 flex-col gap-1">
                                  <span className="font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
                                    Credits
                                  </span>
                                  <input
                                    type="number"
                                    step="1"
                                    min="1"
                                    max="40"
                                    inputMode="numeric"
                                    value={row.credits}
                                    onChange={(e) => updateRow(row.id, "credits", e.target.value)}
                                    className={`w-full rounded-lg border bg-surface-deep/80 px-2.5 py-1.5 font-mono text-sm font-semibold text-foreground tnum shadow-[inset_0_2px_5px_rgba(0,0,0,0.14)] outline-none transition-colors focus:border-gold ${
                                      badCredits ? "border-grade-fail" : "border-border-strong"
                                    }`}
                                  />
                                </label>

                                <button
                                  type="button"
                                  onClick={() => removeRow(row.id)}
                                  aria-label={`Remove Sem ${row.semester}`}
                                  title="Remove semester"
                                  className="mt-4 hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-foreground-muted transition-colors hover:border-grade-fail-border hover:bg-grade-fail-surface hover:text-grade-fail sm:inline-flex"
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-strong/70 pt-4">
                    <button
                      type="button"
                      disabled={!canAdd}
                      onClick={addSemester}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-foreground bg-foreground px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-background shadow-[0_4px_0_var(--border-strong)] transition-all hover:-translate-y-0.5 active:translate-y-0.75 active:shadow-[0_1px_0_var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                    >
                      <Plus size={14} aria-hidden="true" />
                      {canAdd ? "Add Semester" : "Max 10 Reached"}
                    </button>

                    <p className="font-mono text-[11px] text-foreground-muted">
                      Future credits default to your average ({getNextSemesterDefaults(rows).credits} cr/sem).
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Right: Target CGPA Verdict, Simulated Metrics & Chart */}
          <aside className="space-y-6 lg:col-span-5">
            <section className="home-panel p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target size={15} className="text-gold" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-foreground">Target CGPA</h2>
                </div>
                <span className="font-mono text-[11px] text-foreground-muted">0.00 – 10.00</span>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="number"
                  step="any"
                  min="0"
                  max="10"
                  inputMode="decimal"
                  aria-label="Target CGPA"
                  placeholder="e.g. 8.00"
                  value={targetCgpa}
                  onChange={(e) => setTargetCgpa(e.target.value)}
                  className="w-full rounded-lg border border-border-strong bg-surface-elevated px-3.5 py-2 font-mono text-lg font-bold text-foreground tnum outline-none transition-colors focus:border-gold sm:w-32"
                />

                <div className="flex flex-wrap gap-1.5">
                  {TARGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTargetCgpa(preset)}
                      className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-semibold tnum transition-colors ${
                        targetCgpa === preset
                          ? "border-gold-border bg-gold-surface text-gold"
                          : "border-border-strong bg-surface-elevated text-foreground-secondary hover:border-gold-border/60 hover:text-foreground"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-border-strong bg-surface-elevated p-4">
                {summary.requiredSgpa !== null && summary.targetCgpa !== null ? (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground-muted">
                        Required SGPA / Sem ({summary.unknownCount} remaining)
                      </p>
                      <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-foreground tnum">
                        {isTargetSecured ? "0.00" : summary.requiredSgpa.toFixed(2)}
                      </p>
                      <p className="mt-1.5 text-xs text-foreground-secondary">
                        {isTargetSecured
                          ? `Target ${summary.targetCgpa.toFixed(2)} is already secured.`
                          : isTargetReachable
                            ? `Score ${summary.requiredSgpa.toFixed(2)} SGPA in upcoming semester(s) to hit ${summary.targetCgpa.toFixed(2)}.`
                            : `Above 10.00 max. Even with 10.00 SGPA in remaining sem(s), max CGPA is ${summary.maxPossibleCgpa?.toFixed(2)}.`}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-md border px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        isTargetReachable
                          ? "border-grade-excellent-border bg-grade-excellent-surface text-grade-excellent"
                          : "border-grade-fail-border bg-grade-fail-surface text-grade-fail"
                      }`}
                    >
                      {isTargetSecured ? "Secured" : isTargetReachable ? "Achievable" : "Max > 10"}
                    </span>
                  </div>
                ) : summary.targetDiff !== null && summary.currentCgpa !== null && summary.targetCgpa !== null ? (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground-muted">
                        Target Comparison
                      </p>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span className="font-mono text-3xl font-bold tracking-tight text-foreground tnum">
                          {summary.currentCgpa.toFixed(2)}
                        </span>
                        <span className="font-mono text-xs text-foreground-secondary tnum">
                          vs {summary.targetCgpa.toFixed(2)} target
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-foreground-secondary">
                        {isTargetMatched
                          ? `Target CGPA matched (+${summary.targetDiff.toFixed(2)} above target).`
                          : `Short of target by ${Math.abs(summary.targetDiff).toFixed(2)} CGPA. Add an upcoming semester or adjust SGPA.`}
                      </p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        isTargetMatched
                          ? "border-grade-excellent-border bg-grade-excellent-surface text-grade-excellent"
                          : "border-grade-fail-border bg-grade-fail-surface text-grade-fail"
                      }`}
                    >
                      {isTargetMatched ? (
                        <>
                          <CheckCircle2 size={12} aria-hidden="true" />
                          Matched
                        </>
                      ) : (
                        <>
                          <AlertCircle size={12} aria-hidden="true" />
                          Not Matched
                        </>
                      )}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs leading-5 text-foreground-secondary">
                    Add semesters and set a Target CGPA above to see your required SGPA or verify whether your target is matched.
                  </p>
                )}
              </div>
            </section>

            <section className="grid grid-cols-2 gap-3">
              <div className="home-panel p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground-muted">
                  Simulated CGPA
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-foreground tnum">
                  {summary.currentCgpa !== null ? summary.currentCgpa.toFixed(2) : "—"}
                </p>
              </div>

              <div className="home-panel p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground-muted">
                  Equivalent %
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-gold tnum">
                  {summary.equivalentPercent !== null ? `${summary.equivalentPercent.toFixed(1)}%` : "—"}
                </p>
              </div>

              <div className="home-panel p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground-muted">
                  Total Credits
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-foreground tnum">
                  {summary.totalCredits > 0 ? summary.totalCredits : "—"}
                </p>
              </div>

              <div className="home-panel p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground-muted">
                  Division
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-foreground">
                  {summary.division ?? "—"}
                </p>
              </div>
            </section>

            <SimulatorChart points={summary.chartPoints} targetCgpa={summary.targetCgpa} />
          </aside>
        </div>
      </main>
    </div>
  );
}
