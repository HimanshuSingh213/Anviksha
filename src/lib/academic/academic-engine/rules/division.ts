import type { OrdinanceEntry } from "../../academic-db";
import type { DivisionTier, Metric } from "@/types/result";

/**
 * Derives the division tier bar shape from the ordinance's declared bands, converting the
 * resolved band's own scale into ordered segments for the UI. Thresholds are never invented
 * here; they always come from the academic database.
 *
 * @param ordinance - The governing OrdinanceEntry, or null
 * @returns The active scale, the matched score, the scale ceiling, and ordered tier segments
 */
export function determineDivisionPresentation(
  ordinance: OrdinanceEntry | null,
  percentage: Metric<number | null>,
  cgpa: Metric<number | null>
): {
  scale: "PERCENTAGE" | "CGPA" | "CPI" | "NONE";
  score: number | null;
  max: number | null;
  tiers: DivisionTier[] | null;
} {
  const none = { scale: "NONE" as const, score: null, max: null, tiers: null };

  if (ordinance?.rules.divisionFromCpi) {
    const bands = ordinance.rules.divisionFromCpi.bands;
    const floor = bands.reduce((min, b) => Math.min(min, b.minimumCGPA), Infinity);
    const tiers: DivisionTier[] = bands.map((b) => ({
      division: b.division,
      min: b.minimumCGPA,
      max: b.maximumCGPA,
      isFail: false,
      note: b.note,
    }));
    if (Number.isFinite(floor) && floor > 0) {
      tiers.unshift({ division: null, min: 0, max: floor, isFail: true });
    }
    return { scale: "CPI", score: cgpa.value, max: 10, tiers };
  }

  if (ordinance?.rules.divisionFromPercentage) {
    const bands = ordinance.rules.divisionFromPercentage.bands;
    const floor = bands.reduce((min, b) => Math.min(min, b.minimumPercent), Infinity);
    const tiers: DivisionTier[] = bands.map((b: any) => ({
      division: b.division,
      min: b.minimumPercent,
      max:
        b.maximumPercent === undefined || b.maximumPercent === null
          ? null
          : b.maximumPercent,
      isFail: false,
      note: b.note,
    }));
    if (Number.isFinite(floor) && floor > 0) {
      tiers.unshift({ division: null, min: 0, max: floor, isFail: true });
    }
    return { scale: "PERCENTAGE", score: percentage.value, max: 100, tiers };
  }

  if (ordinance?.rules.divisionFromCGPA) {
    const bands = ordinance.rules.divisionFromCGPA.bands;
    const floor = bands.reduce((min, b) => Math.min(min, b.minimumCGPA), Infinity);
    const tiers: DivisionTier[] = bands.map((b) => ({
      division: b.division,
      min: b.minimumCGPA,
      max: b.maximumCGPA,
      isFail: false,
      note: b.note,
    }));
    if (Number.isFinite(floor) && floor > 0) {
      tiers.unshift({ division: null, min: 0, max: floor, isFail: true });
    }
    return { scale: "CGPA", score: cgpa.value, max: 10, tiers };
  }

  return none;
}
