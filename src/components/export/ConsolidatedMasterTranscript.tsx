"use client";

import React, { forwardRef, useMemo } from "react";
import type {
    ExamWebProfile,
    EngineResult,
    SemesterPerformance,
} from "@/types/result";
import { AnvikshaWatermark } from "./AnvikshaWatermark";

interface Props {
    profile?: ExamWebProfile | null;
    engine: EngineResult;
}

export const ConsolidatedMasterTranscript = forwardRef<HTMLDivElement, Props>(
    ({ profile, engine }, ref) => {
        const {
            semesterSummaries,
            sortedSemesters,
            overallTotalCredits,
            overallEarnedCredits,
            overallHeadline,
            overallSecondary,
            division,
            totalActiveBacklogs,
            currentDate,
            gpaLabel,
            gpaColumnLabel,
            usesCgpa,
            ordinanceLabel,
            passRule,
        } = useMemo(() => {
            const { analytics } = engine;

            const perf: SemesterPerformance[] = analytics.semesterPerformance;
            const sorted = perf.map((p) => p.semester);

            const totalCreds = perf.reduce((sum, p) => sum + p.totalCredits, 0);
            const earnedCreds = perf.reduce((sum, p) => sum + p.earnedCredits, 0);
            const activeBacks = perf.reduce((sum, p) => sum + p.backlogCount, 0);

            // Labels follow the ordinance that governs this programme.
            const scale = analytics.divisionPresentation.scale;
            const usesCgpa = scale === "CGPA" || scale === "CPI";
            const gpaLabel = scale === "CPI" ? "CPI" : "CGPA";
            const gpaColumnLabel = scale === "CPI" ? "CPI" : "SGPA";
            const ordinanceCode = engine.programme.ordinance;
            const ordinanceLabel = ordinanceCode
                ? ordinanceCode.startsWith("ORD_")
                    ? `Ordinance ${ordinanceCode.replace("ORD_", "")}`
                    : ordinanceCode
                : "the governing ordinance";
            const passRule = analytics.subjectPassRule.value;

            const summaries = perf.map((p) => {
                const semSgpa = analytics.sgpaBySemester.find(
                    (g) => String(g.semester) === String(p.semester),
                )?.sgpa?.value ?? null;

                return {
                    semNum: p.semester,
                    subjectCount: p.subjectCount,
                    totalCredits: p.totalCredits,
                    earnedCredits: p.earnedCredits,
                    // Report the score on whichever scale the ordinance uses.
                    scoreValue: usesCgpa && semSgpa !== null
                        ? semSgpa.toFixed(2)
                        : p.averagePercentage !== null
                          ? `${p.averagePercentage.toFixed(2)}%`
                          : semSgpa !== null
                            ? semSgpa.toFixed(2)
                            : "—",
                    obtainedMarks: p.obtainedMarks,
                    maxMarks: p.totalMaxMarks,
                    backlogs: p.backlogCount,
                };
            });

            const cgpaValue = analytics.cgpa.value;
            const percentValue = analytics.percentage.value;
            const headlineValue = usesCgpa ? cgpaValue : percentValue;
            const headline = headlineValue !== null ? headlineValue.toFixed(2) : "—";
            const secondary = usesCgpa ? percentValue : cgpaValue;
            const division = analytics.division.value ?? "—";

            const date = new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            });

            return {
                semesterSummaries: summaries,
                sortedSemesters: sorted,
                overallTotalCredits: totalCreds,
                overallEarnedCredits: earnedCreds,
                overallHeadline: headline,
                overallSecondary: secondary,
                division,
                totalActiveBacklogs: activeBacks,
                currentDate: date,
                gpaLabel,
                gpaColumnLabel,
                usesCgpa,
                ordinanceLabel,
                passRule,
            };
        }, [engine]);

        return (
            <div
                ref={ref}
                className="relative w-198.5 min-h-280.75 bg-white text-black font-sans border-t-4 border-t-gold p-8 mx-auto overflow-hidden shadow-none box-border flex flex-col justify-between"
            >
                {/* Background Vector Seal */}
                <div
                    className="absolute inset-0 pointer-events-none flex items-center justify-center p-6 opacity-10 z-0"
                >
                    <div className="w-105 h-105 flex items-center justify-center">
                        <AnvikshaWatermark />
                    </div>
                </div>

                <div className="relative z-10 space-y-4">
                    {/* Top Header */}
                    <div className="text-center border-b-2 border-black pb-3 space-y-1">
                        <div className="flex items-center justify-between font-sans mb-1 text-[10.5px]">
                            <span className="uppercase tracking-widest text-neutral-600 font-medium">
                                Prepared with <strong className="text-black font-bold">Anviksha</strong>
                            </span>
                            <span className="font-mono font-bold text-[#c9a961] bg-[#060608] px-2 py-0.5 rounded text-[10px]">
                                {process.env.NEXT_PUBLIC_APP_URL || "https://anviksha-result.vercel.app"}
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold uppercase tracking-wider text-black">
                            Consolidated Academic Transcript
                        </h1>
                        <p className="text-xs text-neutral-600 font-sans italic">
                            Cumulative Performance & Academic Standing ({ordinanceLabel}) • Generated {currentDate}
                        </p>
                        {profile?.prgname && (
                            <p className="text-xs font-bold text-black uppercase tracking-wide pt-0.5">
                                {profile.prgname}
                            </p>
                        )}
                    </div>

                    {/* Student Metadata Box */}
                    <div className="bg-transparent border border-neutral-800 rounded p-3.5 text-[11px] font-mono grid grid-cols-2 gap-x-8 gap-y-2">
                        <div className="flex items-start gap-3 border-b border-neutral-200 pb-1.5">
                            <span className="text-neutral-500 uppercase font-semibold shrink-0 min-w-28">Student Name :</span>
                            <span className="font-bold text-black uppercase leading-tight wrap-break-word">{profile?.stname || "N/A"}</span>
                        </div>
                        <div className="flex items-start gap-3 border-b border-neutral-200 pb-1.5">
                            <span className="text-neutral-500 uppercase font-semibold shrink-0 min-w-28">Enrollment No :</span>
                            <span className="font-bold text-black leading-tight">{profile?.nrollno || "N/A"}</span>
                        </div>
                        <div className="flex items-start gap-3 border-b border-neutral-200 pb-1.5">
                            <span className="text-neutral-500 uppercase font-semibold shrink-0 min-w-28">Program :</span>
                            <span className="font-bold text-black leading-tight wrap-break-word">
                                {[profile?.prgname, profile?.prgcode ? `(${profile.prgcode})` : ""].filter(Boolean).join(" ") || "N/A"}
                            </span>
                        </div>
                        <div className="flex items-start gap-3 border-b border-neutral-200 pb-1.5">
                            <span className="text-neutral-500 uppercase font-semibold shrink-0 min-w-28">Batch / Year :</span>
                            <span className="font-bold text-black leading-tight">{profile?.byoa || "N/A"}</span>
                        </div>
                        <div className="col-span-2 flex items-start gap-3 pt-0.5">
                            <span className="text-neutral-500 uppercase font-semibold shrink-0 min-w-28">Institution :</span>
                            <span className="font-bold text-black leading-snug wrap-break-word">{profile?.iname || "N/A"}</span>
                        </div>
                    </div>

                    {/* Semester-by-Semester Matrix Table */}
                    <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-black font-mono">
                            <span>Semester-wise Academic Evaluation</span>
                            <span className="text-neutral-500 font-normal">
                                {sortedSemesters.length} Semesters Evaluated
                            </span>
                        </div>

                        <table className="w-full text-[11px] font-mono border-collapse border border-black text-center print:break-inside-auto">
                            <caption className="sr-only">Official GGSIPU Semester-wise Academic Evaluation Matrix</caption>
                            <thead className="print:table-header-group">
                                <tr className="bg-transparent text-black uppercase text-[9.5px] font-bold tracking-wider">
                                    <th scope="col" className="border border-black p-2 text-left">Semester</th>
                                    <th scope="col" className="border border-black p-2">Subjects</th>
                                    <th scope="col" className="border border-black p-2">Credits Offered</th>
                                    <th scope="col" className="border border-black p-2">Credits Earned</th>
                                    <th scope="col" className="border border-black p-2">Total Score</th>
                                    <th scope="col" className="border border-black p-2">
                                        {gpaColumnLabel === "SGPA" ? "SGPA / %" : gpaColumnLabel}
                                    </th>
                                    <th scope="col" className="border border-black p-2">Backlogs</th>
                                </tr>
                            </thead>
                            <tbody>
                                {semesterSummaries.map((sem, idx) => (
                                    <tr key={idx} className={`print:break-inside-avoid`}>
                                        <th scope="row" className="border border-black p-2 text-left font-bold text-black">
                                            Semester {sem.semNum}
                                        </th>
                                        <td className="border border-black p-2 text-neutral-600">{sem.subjectCount}</td>
                                        <td className="border border-black p-2 font-medium">{sem.totalCredits}</td>
                                        <td className="border border-black p-2 font-bold text-black">{sem.earnedCredits}</td>
                                        <td className="border border-black p-2 text-neutral-700">
                                            {sem.maxMarks > 0 ? `${sem.obtainedMarks} / ${sem.maxMarks}` : sem.obtainedMarks}
                                        </td>
                                        <td className="border border-black p-2 font-extrabold text-amber-700 text-xs">
                                            {sem.scoreValue}
                                        </td>
                                        <td className="border border-black p-2 font-bold">
                                            {sem.backlogs === 0 ? (
                                                <span className="text-emerald-800 font-bold">PASS</span>
                                            ) : (
                                                <span className="text-red-700 font-bold">FAIL ({sem.backlogs})</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Official Cumulative Summary Box */}
                    <div className="pt-2">
                        <div className="border-2 border-black bg-transparent rounded-md p-3.5 space-y-3 font-mono">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-700 border-b border-black pb-1.5 flex justify-between items-center">
                                <span>Cumulative Academic Performance Summary</span>
                                <span className="text-neutral-500 font-normal">{ordinanceLabel} Standard</span>
                            </div>

                            <div className="grid grid-cols-4 gap-3 text-center">
                                <div className="p-2 border border-neutral-300 rounded bg-transparent">
                                    <div className="text-[9px] uppercase font-bold text-neutral-500">
                                        {usesCgpa ? `Cumulative ${gpaLabel}` : "Cumulative Percentage"}
                                    </div>
                                    <div className="text-xl font-extrabold text-amber-700 mt-0.5 leading-none">
                                        {overallHeadline === "—"
                                            ? "—"
                                            : `${overallHeadline}${usesCgpa ? "" : "%"}`}
                                    </div>
                                    <div className="text-[8.5px] text-neutral-400 mt-1">
                                        {usesCgpa ? "out of 10.0 scale" : "direct percentage scale"}
                                    </div>
                                </div>

                                <div className="p-2 border border-neutral-300 rounded bg-transparent">
                                    <div className="text-[9px] uppercase font-bold text-neutral-500">
                                        {usesCgpa ? "Equivalent %" : `Equivalent ${gpaLabel}`}
                                    </div>
                                    <div className="text-xl font-extrabold text-black mt-0.5 leading-none">
                                        {overallSecondary === null
                                            ? "Not applicable"
                                            : `${overallSecondary.toFixed(2)}${usesCgpa ? "%" : ""}`}
                                    </div>
                                    <div className="text-[8.5px] text-neutral-400 mt-1">
                                        {usesCgpa
                                            ? `${gpaLabel} × 10.0 Formula`
                                            : "Programme not graded on a 10-point scale"}
                                    </div>
                                </div>

                                <div className="p-2 border border-neutral-300 rounded bg-transparent">
                                    <div className="text-[9px] uppercase font-bold text-neutral-500">Total Credits</div>
                                    <div className="text-xl font-extrabold text-black mt-0.5 leading-none">
                                        {overallEarnedCredits} <span className="text-xs text-neutral-400 font-normal">/ {overallTotalCredits}</span>
                                    </div>
                                    <div className="text-[8.5px] text-neutral-400 mt-1">
                                        {overallTotalCredits > 0 ? `${((overallEarnedCredits / overallTotalCredits) * 100).toFixed(0)}% Earned` : "—"}
                                    </div>
                                </div>

                                <div className="p-2 border border-neutral-300 rounded bg-transparent">
                                    <div className="text-[9px] uppercase font-bold text-neutral-500">Academic Standing</div>
                                    <div className="text-xs font-extrabold uppercase text-black mt-1 leading-tight">
                                        {division}
                                    </div>
                                    <div className="text-[8.5px] text-neutral-400 mt-1">
                                        {totalActiveBacklogs === 0 ? "0 Active Backlogs" : `${totalActiveBacklogs} Active Backlog(s)`}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Official Notes for Verification */}
                    <div className="bg-transparent border border-neutral-300 rounded p-2.5 text-[9.5px] font-mono text-neutral-700 space-y-1">
                        <div className="font-bold text-black uppercase tracking-wider text-[10px]">
                            Evaluation & Conversion Guidelines:
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 leading-tight">
                            <li>
                                <strong>Conversion Formula: </strong>
                                {usesCgpa ? (
                                    <>
                                        Per {ordinanceLabel}, equivalent percentage is computed as{" "}
                                        <code>Percentage = {gpaLabel} × 10.0</code>.
                                    </>
                                ) : (
                                    <>
                                        Under {ordinanceLabel}, standing is classified directly on the
                                        cumulative percentage scale; no {gpaLabel} conversion applies.
                                    </>
                                )}
                            </li>
                            <li>
                                <strong>Credit Allocation: </strong>Theory papers carry 3–4 credits, practical/laboratory sessions carry 1 credit per approved scheme.
                            </li>
                            <li>
                                <strong>Passing Threshold: </strong>
                                {passRule ?? `No letter-grade threshold is published for ${ordinanceLabel}.`}
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Footer Disclaimer */}
                <div className="relative z-10 pt-3 border-t border-black text-[9px] font-mono text-neutral-500 flex justify-between items-center">
                    <span>Generated via <strong>Anviksha Academic Engine</strong></span>
                    <span>UNOFFICIAL ACADEMIC TRANSCRIPT • FOR VERIFICATION & RECRUITMENT REFERENCE</span>
                </div>
            </div>
        );
    }
);

ConsolidatedMasterTranscript.displayName = "ConsolidatedMasterTranscript";
