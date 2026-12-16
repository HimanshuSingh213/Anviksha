"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import DashboardView from "@/components/dashboard/DashboardView";
import Skeleton from "@/components/dashboard/Skeleton";
import useResultStore from "@/store/result-store";
import useRCStore from "@/store/rc-store";
import useIMStore from "@/store/im-store";
import type { ResultData } from "@/types/result";
import type { StdRC } from "@/types/appearingList";
import type { StdIM } from "@/types/internalMarks";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/ApiResponse";

// Result loader and dashboard container
export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [failed, setFailed] = useState(false);

  const result = useResultStore((state) => state.result);
  const engine = useResultStore((state) => state.engineResult);
  const setResult = useResultStore((state) => state.setResult);
  const clearResult = useResultStore((state) => state.clearResult);
  const clearRC = useRCStore((state) => state.clearRC);
  const clearIM = useIMStore((state) => state.clearIM);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await axios.get<ApiSuccessResponse<ResultData>>("/api/result?euno=100");
      if (res.data?.data) {
        setResult(res.data.data);

        // Silently fetch Appearing List (RC) in background if not yet cached
        if (!useRCStore.getState().papers) {
          axios
            .get<ApiSuccessResponse<StdRC[]>>("/api/rc")
            .then((rcRes) => {
              if (rcRes.data?.data) {
                useRCStore.getState().setPapers(rcRes.data.data);
              }
            })
            .catch(() => {
              // Keep papers null when unavailable or closed
            });
        }

        // Silently fetch Internal Marks (IM) unless studenthome already reported it closed
        if (!useIMStore.getState().marks && useIMStore.getState().available !== false) {
          axios
            .get<ApiSuccessResponse<StdIM[]>>("/api/im")
            .then((imRes) => {
              if (imRes.data?.data) {
                useIMStore.getState().setMarks(imRes.data.data);
              }
            })
            .catch(() => {
              // Keep marks null when unavailable or closed
            });
        }
      }
    } catch (err) {
      const apiErr = (err as AxiosError<ApiErrorResponse>).response?.data;

      if (apiErr && !apiErr.success) {
        if (apiErr.code === "SESSION_EXPIRED") {
          document.cookie = "auth_session=; Max-Age=0; path=/";
          clearResult();
          clearRC();
          clearIM();
          sessionStorage.removeItem("anviksha-result-storage");
          sessionStorage.removeItem("anviksha-rc-storage");
          sessionStorage.removeItem("anviksha-im-storage");
          router.replace("/login?expired=true");
          return;
        }
        const fallback: Record<string, string> = {
          RATE_LIMITED: "Account access locked. Try again later.",
          VALIDATION_ERROR: "Validation failed.",
          UPSTREAM_ERROR: "GGSIPU portal is unreachable.",
          NETWORK_ERROR: "GGSIPU portal is unreachable.",
        };
        toast.error(apiErr.error || fallback[apiErr.code] || "An unexpected error occurred.");
      } else {
        toast.error("Network error. Please check your connection.");
      }
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [clearIM, clearRC, clearResult, router, setResult]);

  useEffect(() => {
    const hasAuthCookie = document.cookie.split("; ").some((c) => c.startsWith("auth_session="));

    if (!hasAuthCookie) {
      const hadCache = Boolean(
        result || useRCStore.getState().papers || useIMStore.getState().marks
      );
      clearResult();
      clearRC();
      clearIM();
      sessionStorage.removeItem("anviksha-result-storage");
      sessionStorage.removeItem("anviksha-rc-storage");
      sessionStorage.removeItem("anviksha-im-storage");
      router.replace(hadCache ? "/login?expired=true" : "/login");
      return;
    }

    setAuthorized(true);
    if (!result) fetchResults();
    else setLoading(false);
  }, [result, fetchResults, clearResult, clearRC, clearIM, router]);

  if (failed && !engine) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-start justify-center gap-4 px-4 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Could not load your result</h1>
        <p className="text-sm text-foreground-secondary">The result portal did not respond. Try again in a moment.</p>
        <button
          type="button"
          onClick={fetchResults}
          className="cursor-pointer rounded-md border border-border-strong bg-surface px-5 py-2.5 font-mono text-[13px] font-semibold text-foreground-secondary transition-colors hover:border-gold-border hover:text-gold"
        >
          Try again
        </button>
      </main>
    );
  }

  if (!authorized) return null;
  if (loading || !engine) return <Skeleton />;

  return <DashboardView engine={engine} />;
}
