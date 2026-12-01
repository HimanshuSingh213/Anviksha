"use client";

import axios from "axios";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import useResultStore from "@/store/result-store";
import useRCStore from "@/store/rc-store";

export function LogoutButton() {
  const router = useRouter();
  const clearResult = useResultStore((state) => state.clearResult);
  const clearRC = useRCStore((state) => state.clearRC);

  const handleLogout = async () => {
    try {
      await axios.post("/api/logout");
      toast.success("Logged out successfully");
    } catch {
      toast.error("Failed to log out");
    } finally {
      document.cookie = "auth_session=; Max-Age=0; path=/";
      clearResult();
      clearRC();
      sessionStorage.removeItem("anviksha-result-storage");
      sessionStorage.removeItem("anviksha-rc-storage");
      router.replace("/login");
    }
  };

  return (
    <button
      onClick={handleLogout}
      title="Logout"
      aria-label="Logout"
      className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full text-xs font-mono font-medium text-foreground-secondary hover:text-grade-fail hover:bg-grade-fail-surface/40 transition-colors cursor-pointer shrink-0"
    >
      <LogOut size={13} aria-hidden="true" />
      <span className="hidden sm:inline">Logout</span>
    </button>
  );
}
