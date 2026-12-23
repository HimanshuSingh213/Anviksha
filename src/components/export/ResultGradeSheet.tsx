"use client";

import React, { forwardRef } from "react";
import { isSubjectPassed } from "@/lib/academic/academic-engine";
import type { ExamWebProfile, SubjectResult } from "@/types/result";
import { AnvikshaWatermark } from "./AnvikshaWatermark";

function getGradeColorClass(grade: string): string {
    if (grade === "O" || grade === "A+" || grade === "A") {
        return "text-emerald-700 font-bold";
    }
    if (grade === "B+" || grade === "B" || grade === "C" || grade === "P") {
        return "text-blue-700 font-bold";
    }
    if (grade === "–") {
        return "text-neutral-600";
    }
    return "text-red-700 font-bold";
}

interface ResultGradeSheetProps {
    profile?: ExamWebProfile | null;
    subjectResults: SubjectResult[];
    activeSem: string;
    /** Engine-computed CGPA/SGPA for the rendered scope, or null when unavailable. */
    gpa: number | null;
    /** Label matching the ordinance's own scale (e.g. "Overall CGPA" or "Cumulative %"). */
    gpaLabel: string;
}

export const ResultGradeSheet = forwardRef<HTMLDivElement, ResultGradeSheetProps>(
    ({ profile, subjectResults, activeSem, gpa, gpaLabel }, ref) => {
        const totalCredits = subjectResults.reduce(
            (sum, s) => sum + (s.credits.value ?? 0),
            0,
        );
        const earnedCredits = subjectResults
            .filter((s) => isSubjectPassed(s.semantic))
            .reduce((sum, s) => sum + (s.credits.value ?? 0), 0);

        const tableRows = subjectResults.map((s) => {
            const grade = s.grade?.value ?? "–";
            return {
                paperCode: s.rawCode,
                subjectTitle: s.name,
                internalMarks: s.internal,
                externalMarks: s.external,
                totalMarks: s.total ?? s.rawTotal ?? "–",
                credit: s.credits.value ?? "–",
                grade,
                points: s.gradePointUsedForGpa ?? "–",
                gradeColorClass: getGradeColorClass(grade),
            };
        });

        const scoreDisplay =
            gpa === null ? "Not applicable" : `${gpa.toFixed(2)}${gpaLabel.toLowerCase().includes("percentage") ? "%" : ""}`;

        const isOverall = activeSem === "100";
        const docTitle = isOverall ? "Cumulative Academic Record" : "Semester Grade Sheet";
        const docSub = isOverall ? "All Semesters Summary & Unofficial Transcript" : "Personal Reference Marksheet";
        const semRoman = isOverall ? "All Semesters (Cumulative)" : (
            activeSem === "1" ? "First Semester" :
            activeSem === "2" ? "Second Semester" :
            activeSem === "3" ? "Third Semester" :
            activeSem === "4" ? "Fourth Semester" :
            activeSem === "5" ? "Fifth Semester" :
            activeSem === "6" ? "Sixth Semester" :
            activeSem === "7" ? "Seventh Semester" :
            activeSem === "8" ? "Eighth Semester" : `Semester ${activeSem}`
        );

        // Split rows into A4 pages
        const pages = paginateRows(tableRows, 20, 20, 20);

        return (
            <div ref={ref} className="space-y-6">
                {pages.map((pageRows, pageIndex) => {
                    const isFirstPage = pageIndex === 0;
                    const isLastPage = pageIndex === pages.length - 1;

                    return (
                        <div
                            key={pageIndex}
                            data-pdf-page
                            className="relative w-198.5 min-h-280.75 bg-white text-black font-sans border-t-4 border-t-gold p-8 mx-auto overflow-hidden shadow-none box-border flex flex-col justify-between"
                        >
                            {/* Background SVG Watermark Seal */}
                            <div
                                className="absolute inset-0 pointer-events-none flex items-center justify-center p-6 opacity-10 z-0"
                            >
                                <div className="w-105 h-105 flex items-center justify-center">
                                    <AnvikshaWatermark />
                                </div>
                            </div>

                            <div className="relative z-10 space-y-4 text-black">
                                {/* Header */}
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
                                        {docTitle}
                                    </h1>
                                    <p className="text-xs text-neutral-600 font-sans italic">
                                        {docSub}
                                    </p>
                                    {profile?.prgname && (
                                        <p className="text-xs font-bold text-black uppercase tracking-wide pt-0.5">
                                            {profile.prgname}
                                        </p>
                                    )}
                                </div>

                                {/* Full student metadata on page 1; compact identity strip on continuation pages */}
                                {isFirstPage ? (
                                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs font-sans border-b border-black pb-3">
                                        <div className="flex items-start gap-3">
                                            <span className="text-neutral-600 min-w-28 font-medium shrink-0">Name :</span>
                                            <span className="font-bold uppercase text-black leading-tight wrap-break-word">{profile?.stname || "N/A"}</span>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <span className="text-neutral-600 min-w-28 font-medium shrink-0">Semester :</span>
                                            <span className="font-bold text-black leading-tight">{semRoman}</span>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <span className="text-neutral-600 min-w-28 font-medium shrink-0">Enrollment No :</span>
                                            <span className="font-bold text-black leading-tight">{profile?.nrollno || "N/A"}</span>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <span className="text-neutral-600 min-w-28 font-medium shrink-0">Institution :</span>
                                            <span className="font-bold text-black leading-snug wrap-break-word">{profile?.iname || "N/A"}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between text-[11px] font-sans border-b border-black pb-2">
                                        <span>
                                            <span className="text-neutral-600">Name: </span>
                                            <strong className="uppercase">{profile?.stname || "N/A"}</strong>
                                            <span className="text-neutral-500"> ({profile?.nrollno || "N/A"})</span>
                                        </span>
                                        <span className="font-semibold">{semRoman} — Continued</span>
                                    </div>
                                )}

                                {/* Subject Table */}
                                {pageRows.length > 0 && (
                                    <table className="w-full text-xs font-sans border-collapse border border-black text-center">
                                        <caption className="sr-only">Academic Marks Breakdown Table</caption>
                                        <thead>
                                            <tr className="bg-[#18181b] text-white uppercase text-[10px] font-bold border-b border-black">
                                                <th className="border border-black p-2 text-left">Code</th>
                                                <th className="border border-black p-2 text-left">Paper Title</th>
                                                <th className="border border-black p-2">Credit</th>
                                                <th className="border border-black p-2">INT</th>
                                                <th className="border border-black p-2">EXT</th>
                                                <th className="border border-black p-2">Total</th>
                                                <th className="border border-black p-2">Grade</th>
                                                <th className="border border-black p-2">GP</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {pageRows.map((row, idx) => (
                                                <tr key={idx} className="border-b border-neutral-300">
                                                    <td className="border border-black p-1.5 text-left font-bold">{row.paperCode}</td>
                                                    <td className="border border-black p-1.5 text-left font-medium">{row.subjectTitle}</td>
                                                    <td className="border border-black p-1.5">{row.credit}</td>
                                                    <td className="border border-black p-1.5 text-neutral-700">{row.internalMarks ?? "–"}</td>
                                                    <td className="border border-black p-1.5 text-neutral-700">{row.externalMarks ?? "–"}</td>
                                                    <td className="border border-black p-1.5 font-bold">{row.totalMarks}</td>
                                                    <td className={`border border-black p-1.5 ${row.gradeColorClass}`}>{row.grade}</td>
                                                    <td className="border border-black p-1.5 font-semibold">{row.points}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}

                                {/* Summary Box on the final page */}
                                {isLastPage && (
                                    <div className="border border-black border-dashed p-3.5 font-sans flex justify-around text-xs text-center rounded-sm">
                                        <div>
                                            <span className="block text-[10px] text-neutral-600 uppercase font-bold">Total Credits</span>
                                            <span className="font-bold text-sm text-black">{totalCredits}</span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] text-neutral-600 uppercase font-bold">Earned Credits</span>
                                            <span className="font-bold text-sm text-emerald-800">{earnedCredits}</span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] text-neutral-600 uppercase font-bold">
                                                {gpaLabel}
                                            </span>
                                            <span className="font-extrabold text-base text-amber-700">
                                                {scoreDisplay}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Disclaimer Footer */}
                            <div className="relative z-10 pt-2 text-[10px] font-sans text-neutral-600 border-t border-black flex items-center justify-between gap-4">
                                <p>
                                    <strong>UNOFFICIAL COPY: </strong>Reproduced from student result data for personal reference. Not an official transcript issued by GGSIPU.
                                </p>
                                <span className="font-mono font-bold text-black shrink-0">
                                    Page {pageIndex + 1} of {pages.length}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }
);

function paginateRows<T>(rows: T[], firstPageSize: number, nextPageSize: number, lastPageMaxWithSummary: number): T[][] {
    if (rows.length === 0) return [[]];
    const chunks: T[][] = [];
    let cursor = 0;

    while (cursor < rows.length) {
        const limit = chunks.length === 0 ? firstPageSize : nextPageSize;
        chunks.push(rows.slice(cursor, cursor + limit));
        cursor += limit;
    }

    // If the final page has too many rows to fit the summary box comfortably, add a trailing page.
    if (chunks[chunks.length - 1].length > lastPageMaxWithSummary) {
        chunks.push([]);
    }
    return chunks;
}

ResultGradeSheet.displayName = "ResultGradeSheet";
