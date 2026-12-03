import type { EngineResult } from "@/types/result";
import { p } from "framer-motion/client";

export const MAX_SEMESTERS = 10;
export const DEFAULT_CREDITS = 22;

export interface SemesterRow {
  id: string;
  semester: number;
  sgpa: string; // Blank ("") means upcoming semester to solve for
  credits: string;
  fromResult?: boolean;
}

export interface ChartPoint {
  semLabel: string;
  sgpa: number;
  cgpa: number;
  isProjected: boolean;
}

export interface SimulationSummary {
  totalCredits: number;
  earnedCredits: number;
  unknownCount: number;
  currentCgpa: number | null;
  equivalentPercent: number | null;
  division: string | null;
  targetCgpa: number | null;
  requiredSgpa: number | null;
  maxPossibleCgpa: number | null;
  targetDiff: number | null;
  chartPoints: ChartPoint[];
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function getOrdinance11Division(cgpa: number): string {
  if (cgpa === 10) return "Exemplary Performance";
  if (cgpa >= 6.5) return "First Division";
  if (cgpa >= 5) return "Second Division";
  if (cgpa >= 4) return "Third Division";
  return "Below Pass";
}

// Auto-fills declared semesters when logged in, otherwise starts empty.
export function getInitialSemesters(engine: EngineResult | null): SemesterRow[] {
  if (!engine) return [];

  const perfBySem = new Map(
    engine.analytics.semesterPerformance.map((p) => [String(p.semester), p.totalCredits])
  );

  return engine.analytics.sgpaBySemester
    .filter(({ sgpa }) => sgpa.value !== null)
    .slice(0, MAX_SEMESTERS)
    .map(({ semester, sgpa }, idx) => {
      const semNum = Number(semester) || idx + 1;
      const credits = perfBySem.get(String(semester)) || DEFAULT_CREDITS;
      return {
        id: `sem-${semNum}-${idx}`,
        semester: semNum,
        sgpa: Number(sgpa.value).toFixed(2),
        credits: String(credits),
        fromResult: true,
      };
    });
}

// Suggests next semester number and average credits from existing rows.
export function getNextSemesterDefaults(rows: SemesterRow[]) {
  const maxSem = rows.reduce((max, r) => Math.max(max, r.semester), 0);
  const creditList = rows.map((r) => Number(r.credits)).filter((c) => c > 0);
  const avgCredits =
    creditList.length > 0
      ? Math.round(creditList.reduce((a, b) => a + b, 0) / creditList.length)
      : DEFAULT_CREDITS;

  return { semester: maxSem + 1, credits: String(avgCredits) };
}

export function calculateSimulation(
  rows: SemesterRow[],
  targetInput: string
): SimulationSummary {
  let earnedCredits = 0;
  let earnedPoints = 0;
  let unknownCredits = 0;
  let unknownCount = 0;

  // Sum scored and blank semesters
  for (const row of rows) {
    const credits = Number(row.credits);
    if (!Number.isFinite(credits) || credits <= 0) continue;

    if (row.sgpa.trim() === "") {
      unknownCredits += credits;
      unknownCount += 1;
    } else {
      const sgpa = Number(row.sgpa);
      if (Number.isFinite(sgpa) && sgpa >= 0 && sgpa <= 10) {
        earnedCredits += credits;
        earnedPoints += sgpa * credits;
      }
    }
  }

  const currentCgpa = earnedCredits > 0 ? round2(earnedPoints / earnedCredits) : null;
  const equivalentPercent = currentCgpa !== null ? round2(currentCgpa * 10) : null;
  const division = currentCgpa !== null ? getOrdinance11Division(currentCgpa) : null;

  // Check target CGPA
  const parsedTarget = targetInput.trim() === "" ? NaN : Number(targetInput);
  const targetCgpa =
    Number.isFinite(parsedTarget) && parsedTarget >= 0 && parsedTarget <= 10
      ? round2(parsedTarget)
      : null;

  let requiredSgpa: number | null = null;
  let maxPossibleCgpa: number | null = null;
  let targetDiff: number | null = null;

  if (targetCgpa !== null) {
    if (unknownCount > 0 && unknownCredits > 0) {
      const totalCredits = earnedCredits + unknownCredits;
      requiredSgpa = round2((targetCgpa * totalCredits - earnedPoints) / unknownCredits);
      maxPossibleCgpa = round2((earnedPoints + 10 * unknownCredits) / totalCredits);
    } else if (currentCgpa !== null) {
      targetDiff = round2(currentCgpa - targetCgpa);
    }
  }

  // Build chart points
  const chartPoints: ChartPoint[] = [];
  let runCredits = 0;
  let runPoints = 0;

  for (const row of rows) {
    const credits = Number(row.credits);
    if (!Number.isFinite(credits) || credits <= 0) continue;

    const isBlank = row.sgpa.trim() === "";
    let sgpaValue: number | null = null;
    let isProjected = false;

    if (!isBlank) {
      const n = Number(row.sgpa);
      if (Number.isFinite(n) && n >= 0 && n <= 10) sgpaValue = n;
    } else if (requiredSgpa !== null) {
      sgpaValue = Math.max(0, Math.min(10, requiredSgpa));
      isProjected = true;
    }

    if (sgpaValue === null) continue;

    runCredits += credits;
    runPoints += sgpaValue * credits;
    chartPoints.push({
      semLabel: `Sem ${row.semester}`,
      sgpa: round2(sgpaValue),
      cgpa: round2(runPoints / runCredits),
      isProjected,
    });
  }

  return {
    totalCredits: earnedCredits + unknownCredits,
    earnedCredits,
    unknownCount,
    currentCgpa,
    equivalentPercent,
    division,
    targetCgpa,
    requiredSgpa,
    maxPossibleCgpa,
    targetDiff,
    chartPoints,
  };
}
