"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import Skeleton from "@/components/dashboard/Skeleton";
import InternalMarksView from "@/components/internalMarks/InternalMarksView";
import useResultStore from "@/store/result-store";
import useRCStore from "@/store/rc-store";
import useIMStore from "@/store/im-store";
import type { StdIM } from "@/types/internalMarks";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/ApiResponse";

// Internal Marks (IM) page: shows continuous evaluation / internal marks pulled from the exam portal.
export default function IMPage() {
  const router = useRouter();
  const [marks, setMarks] = useState<StdIM[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [failed, setFailed] = useState(false);

  const fetchInternalMarks = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await axios.get<ApiSuccessResponse<StdIM[]>>("/api/im");
      if (res.data?.data) {
        useIMStore.getState().setMarks(res.data.data);
        setMarks(res.data.data);
      }
    } catch (err) {
      const apiErr = (err as AxiosError<ApiErrorResponse>).response?.data;

      if (apiErr && !apiErr.success) {
        if (apiErr.code === "FEATURE_UNAVAILABLE") {
          useIMStore.getState().clearIM();
          useIMStore.getState().setAvailable(false);
          setUnavailable(true);
          return;
        }
        if (apiErr.code === "SESSION_EXPIRED") {
          document.cookie = "auth_session=; Max-Age=0; path=/";
          useResultStore.getState().clearResult();
          useRCStore.getState().clearRC();
          useIMStore.getState().clearIM();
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
  }, [router]);

  useEffect(() => {
    const hasAuthCookie = document.cookie.split("; ").some((c) => c.startsWith("auth_session="));

    if (!hasAuthCookie) {
      const hadCache = Boolean(
        useResultStore.getState().result ||
          useRCStore.getState().papers ||
          useIMStore.getState().marks
      );
      useResultStore.getState().clearResult();
      useRCStore.getState().clearRC();
      useIMStore.getState().clearIM();
      sessionStorage.removeItem("anviksha-result-storage");
      sessionStorage.removeItem("anviksha-rc-storage");
      sessionStorage.removeItem("anviksha-im-storage");
      router.replace(hadCache ? "/login?expired=true" : "/login");
      return;
    }

    setAuthorized(true);
    const { marks: cached, available } = useIMStore.getState();
    if (available === false) {
      setUnavailable(true);
      setLoading(false);
    } else if (cached) {
      setMarks(cached);
      setLoading(false);
    } else {
      fetchInternalMarks();
    }
  }, [fetchInternalMarks, router]);

  if (!authorized) return null;
  if (loading) return <Skeleton />;

  if (unavailable) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-start justify-center gap-4 px-4 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Internal Marks are currently closed</h1>
        <p className="text-sm text-foreground-secondary">
          GGSIPU has temporarily removed Internal Marks from the examination portal.
        </p>
        <Link
          href="/dashboard"
          className="rounded-md border border-border-strong bg-surface px-5 py-2.5 font-mono text-[13px] font-semibold text-foreground-secondary transition-colors hover:border-gold-border hover:text-gold"
        >
          Back to Dashboard
        </Link>
      </main>
    );
  }

  if (failed && !marks) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-start justify-center gap-4 px-4 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Could not load internal marks</h1>
        <p className="text-sm text-foreground-secondary">The exam portal did not respond. Try again in a moment.</p>
        <button
          type="button"
          onClick={fetchInternalMarks}
          className="cursor-pointer rounded-md border border-border-strong bg-surface px-5 py-2.5 font-mono text-[13px] font-semibold text-foreground-secondary transition-colors hover:border-gold-border hover:text-gold"
        >
          Try again
        </button>
      </main>
    );
  }

  return <InternalMarksView marks={marks ?? []} />;
}
