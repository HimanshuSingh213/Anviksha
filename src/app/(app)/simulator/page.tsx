"use client";

import SimulatorView from "@/components/simulator/SimulatorView";
import useResultStore from "@/store/result-store";

// Public Ordinance 11 Semester & CGPA Simulator; auto-fills when logged in.
export default function SimulatorPage() {
  const engine = useResultStore((state) => state.engineResult);

  return <SimulatorView engine={engine} />;
}
