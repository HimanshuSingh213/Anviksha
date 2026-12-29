import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { StdRC } from "@/types/appearingList";

interface RCStore {
  papers: StdRC[] | null;
  setPapers: (papers: StdRC[]) => void;
  clearRC: () => void;
}

const useRCStore = create<RCStore>()(
  persist(
    (set) => ({
      papers: null,
      setPapers: (papers) => set({ papers }),
      clearRC: () => set({ papers: null }),
    }),
    {
      name: "anviksha-rc-storage",
      storage: createJSONStorage(() => sessionStorage), // clears automatically when browser tab closes
    }
  )
);

export default useRCStore;
export { useRCStore };
