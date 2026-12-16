import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { StdIM } from "@/types/internalMarks";

interface IMStore {
  marks: StdIM[] | null;
  available: boolean | null;
  lastFetched: number | null;
  setMarks: (marks: StdIM[]) => void;
  setAvailable: (available: boolean | null) => void;
  clearIM: () => void;
}

const useIMStore = create<IMStore>()(
  persist(
    (set) => ({
      marks: null,
      available: null,
      lastFetched: null,
      setMarks: (marks) =>
        set({
          marks,
          available: true,
          lastFetched: Date.now(),
        }),
      setAvailable: (available) => set({ available }),
      clearIM: () => set({ marks: null, available: null, lastFetched: null }),
    }),
    {
      name: "anviksha-im-storage",
      storage: createJSONStorage(() => sessionStorage), // clears automatically when browser tab closes
    }
  )
);

export default useIMStore;
export { useIMStore };
