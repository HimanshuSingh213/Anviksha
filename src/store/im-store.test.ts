import { describe, it, expect, beforeEach } from "vitest";
import useIMStore from "./im-store";
import type { StdIM } from "@/types/internalMarks";

describe("Zustand Store: useIMStore", () => {
  beforeEach(() => {
    useIMStore.getState().clearIM();
  });

  const mockMarks: StdIM[] = [
    {
      nrollno: "04016449823",
      stname: "Test Student",
      euno: 3,
      papercode: "ICT201",
      papername: "SOFTWARE ENGINEERING",
      maxmarks: 40,
      marks: 34,
    },
  ];

  it("initializes with empty state", () => {
    const state = useIMStore.getState();
    expect(state.marks).toBeNull();
    expect(state.available).toBeNull();
    expect(state.lastFetched).toBeNull();
  });

  it("sets marks, marks available true, and updates lastFetched timestamp", () => {
    useIMStore.getState().setMarks(mockMarks);
    const state = useIMStore.getState();
    expect(state.marks).toEqual(mockMarks);
    expect(state.available).toBe(true);
    expect(state.lastFetched).toBeTypeOf("number");
    expect(state.lastFetched).toBeGreaterThan(0);
  });

  it("stores unavailable state explicitly", () => {
    useIMStore.getState().setAvailable(false);
    const state = useIMStore.getState();
    expect(state.available).toBe(false);
    expect(state.marks).toBeNull();
  });

  it("clears state properly", () => {
    useIMStore.getState().setMarks(mockMarks);
    useIMStore.getState().clearIM();
    const state = useIMStore.getState();
    expect(state.marks).toBeNull();
    expect(state.available).toBeNull();
    expect(state.lastFetched).toBeNull();
  });
});
