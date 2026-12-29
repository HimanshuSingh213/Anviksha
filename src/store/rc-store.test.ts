import { describe, it, expect, beforeEach } from "vitest";
import useRCStore from "./rc-store";
import type { StdRC } from "@/types/appearingList";

describe("Zustand Store: useRCStore", () => {
  beforeEach(() => {
    useRCStore.getState().clearRC();
  });

  const mockPapers: StdRC[] = [
    {
      nrollno: "12345678901",
      stname: "Test Student",
      euno: 3,
      papercode: "ICT201T",
      papername: "FOUNDATIONS OF COMPUTER SCIENCE",
      fee: 0,
    },
  ];

  it("initializes with empty state", () => {
    const state = useRCStore.getState();
    expect(state.papers).toBeNull();
  });

  it("sets papers", () => {
    useRCStore.getState().setPapers(mockPapers);
    const state = useRCStore.getState();
    expect(state.papers).toEqual(mockPapers);
  });

  it("clears state properly", () => {
    useRCStore.getState().setPapers(mockPapers);
    useRCStore.getState().clearRC();
    const state = useRCStore.getState();
    expect(state.papers).toBeNull();
  });
});
