import { analyzeResult } from "@/lib/academic/academic-engine";
import { SEMESTERS } from "./sample-data";

// Approximate total marks matching each sample grade
const SAMPLE_MARKS: Record<string, number> = {
  O: 93,
  "A+": 81,
  A: 69,
  "B+": 59,
  B: 52,
  P: 42,
};

const EXAM_DATES = [
  ["12,2024", "2025-02-04"],
  ["05,2025", "2025-07-14"],
  ["12,2025", "2026-02-03"],
  ["05,2026", "2026-07-14"],
];

function buildSampleEngineResult() {
  const customCredits: Record<string, number> = {};
  const rows: (string | number)[][] = [];

  for (let semIndex = 0; semIndex < SEMESTERS.length; semIndex++) {
    const subjects = SEMESTERS[semIndex];
    const [examSession, resultDate] = EXAM_DATES[semIndex];

    for (const subject of subjects) {
      customCredits[subject.code] = subject.credits;

      const total = SAMPLE_MARKS[subject.grade];
      const internal = Math.round(total * 0.4);
      const external = total - internal;

      rows.push([
        semIndex + 1,
        subject.code,
        subject.name.toUpperCase(),
        internal,
        external,
        total,
        "08",
        examSession,
        resultDate,
      ]);
    }
  }

  return analyzeResult(
    {
      stprofile: {
        nrollno: "00000000000",
        stname: "SAMPLE STUDENT",
        byoa: 2024,
        yoa: 2024,
        prgcode: "027",
        prgname: "BACHELOR OF TECHNOLOGY (COMPUTER SCIENCE AND ENGINEERING)",
      },
      stresult: rows,
    },
    customCredits
  );
}

export const SAMPLE_ENGINE = buildSampleEngineResult();
