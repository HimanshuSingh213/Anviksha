import { describe, it, expect } from "vitest";
import {
  calculateSimulation,
  getInitialSemesters,
  getNextSemesterDefaults,
  type SemesterRow,
} from "./simulator-math";

describe("simulator-math", () => {
  it("starts empty when user is not logged in", () => {
    expect(getInitialSemesters(null)).toEqual([]);
  });

  it("averages existing semester credits when suggesting next semester defaults", () => {
    const rows: SemesterRow[] = [
      { id: "1", semester: 1, sgpa: "7.5", credits: "23" },
      { id: "2", semester: 2, sgpa: "8.0", credits: "21" },
    ];
    expect(getNextSemesterDefaults(rows)).toEqual({ semester: 3, credits: "22" });
  });

  it("computes credit-weighted CGPA and target comparison when all rows are scored", () => {
    const rows: SemesterRow[] = [
      { id: "1", semester: 1, sgpa: "8.0", credits: "22" },
      { id: "2", semester: 2, sgpa: "9.0", credits: "22" },
    ];
    const res = calculateSimulation(rows, "8.2");

    expect(res.currentCgpa).toBe(8.5);
    expect(res.equivalentPercent).toBe(85);
    expect(res.division).toBe("First Division");
    expect(res.targetDiff).toBe(0.3);
    expect(res.requiredSgpa).toBeNull();
  });

  it("solves required SGPA per unknown semester to hit target CGPA", () => {
    const rows: SemesterRow[] = [
      { id: "1", semester: 1, sgpa: "7.0", credits: "22" },
      { id: "2", semester: 2, sgpa: "7.0", credits: "22" },
      { id: "3", semester: 3, sgpa: "", credits: "22" },
      { id: "4", semester: 4, sgpa: "", credits: "22" },
    ];
    const res = calculateSimulation(rows, "8.0");

    expect(res.currentCgpa).toBe(7);
    expect(res.requiredSgpa).toBe(9);
    expect(res.maxPossibleCgpa).toBe(8.5);
    expect(res.chartPoints).toHaveLength(4);
    expect(res.chartPoints[2].isProjected).toBe(true);
    expect(res.chartPoints[2].sgpa).toBe(9);
  });

  it("reports max possible CGPA when required SGPA exceeds 10.0", () => {
    const rows: SemesterRow[] = [
      { id: "1", semester: 1, sgpa: "6.0", credits: "22" },
      { id: "2", semester: 2, sgpa: "", credits: "22" },
    ];
    const res = calculateSimulation(rows, "9.0");

    expect(res.requiredSgpa).toBe(12);
    expect(res.maxPossibleCgpa).toBe(8);
  });
});
