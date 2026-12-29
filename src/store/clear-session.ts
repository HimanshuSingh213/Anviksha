import useResultStore from "./result-store";
import useRCStore from "./rc-store";
import useIMStore from "./im-store";

// Clears all student Zustand stores and sessionStorage keys
export function clearStudentSession() {
  const resultStore = useResultStore.getState();
  if (
    resultStore.result ||
    resultStore.engineResult ||
    Object.keys(resultStore.customCredits).length > 0
  ) {
    resultStore.clearResult();
  }

  const rcStore = useRCStore.getState();
  if (rcStore.papers) {
    rcStore.clearRC();
  }

  const imStore = useIMStore.getState();
  if (imStore.marks || imStore.available !== null) {
    imStore.clearIM();
  }

  if (typeof window !== "undefined") {
    sessionStorage.removeItem("anviksha-result-storage");
    sessionStorage.removeItem("anviksha-rc-storage");
    sessionStorage.removeItem("anviksha-im-storage");
  }
}
