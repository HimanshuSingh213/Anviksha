"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AnalyticsView from "@/components/analytics/AnalyticsView";
import Skeleton from "@/components/dashboard/Skeleton";
import useResultStore from "@/store/result-store";
import useRCStore from "@/store/rc-store";
import useIMStore from "@/store/im-store";

// Redirects if session is missing or no result has been loaded.
export default function AnalyticsPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const engine = useResultStore((state) => state.engineResult);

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
    if (!engine) router.push("/dashboard");
  }, [engine, router]);

  if (!authorized) return null;
  if (!engine) return <Skeleton />;
  return <AnalyticsView engine={engine} />;
}
