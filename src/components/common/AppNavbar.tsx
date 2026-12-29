"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Bell, ClipboardCheck, ClipboardList, HelpCircle, Home, Menu, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import ThemeToggle from "@/components/common/ThemeToggle";
import useResultStore from "@/store/result-store";
import useRCStore from "@/store/rc-store";
import useIMStore from "@/store/im-store";
import { clearStudentSession } from "@/store/clear-session";

// Section links for visitors. Anchors point at the homepage, so they work from any page.
const PUBLIC_LINKS = [
    { href: "/#engine", label: "The Engine" },
    { href: "/#coverage", label: "Circulars" },
    { href: "/#ordinance", label: "Ordinance" },
    { href: "/#privacy", label: "Privacy" },
    { href: "/calculations", label: "Calculation Guide" },
    { href: "/simulator", label: "Simulator" },
];

// Standalone pages have no homepage sections, so they link to each other plus Home.
const STANDALONE_LINKS = [
    { href: "/", label: "Home" },
    { href: "/notices", label: "Circulars" },
    { href: "/calculations", label: "Calculation Guide" },
    { href: "/simulator", label: "Simulator" },
];

// Primary navigation tabs for authenticated dashboard views.
const DASHBOARD_TABS = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/analytics", label: "Analytics" },
    { href: "/rc", label: "Appearing List" },
    { href: "/im", label: "Internal Marks" },
];

export default function AppNavbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Sync navbar auth state and clear stale cache when auth_session expires on any route.
    useEffect(() => {
        const loggedInNow = document.cookie.split("; ").some((c) => c.startsWith("auth_session="));
        setIsAuthenticated(loggedInNow);

        if (!loggedInNow && !pathname.startsWith("/test")) {
            const hadCachedData = Boolean(
                useResultStore.getState().result ||
                    useRCStore.getState().papers ||
                    useIMStore.getState().marks
            );
            // Skip toast if logout already cleared storage
            const hadStorageCache = Boolean(
                sessionStorage.getItem("anviksha-result-storage") ||
                    sessionStorage.getItem("anviksha-rc-storage") ||
                    sessionStorage.getItem("anviksha-im-storage")
            );
            if (hadCachedData) {
                clearStudentSession();
                if (hadStorageCache) {
                    toast.error("Session timed out. Please log in again.", {
                        id: "session-timeout-toast",
                    });
                }
                router.refresh();
            }
        }
    }, [pathname, router]);

    const loggedIn = isAuthenticated;
    const showRC = useRCStore((state) => state.papers !== null);
    const showIM = useIMStore((state) => state.marks !== null);
    const dashboardTabs = DASHBOARD_TABS.filter(
        (tab) => (tab.href !== "/rc" || showRC) && (tab.href !== "/im" || showIM)
    );

    const mobilePortalLinks = [];
    if (showRC) {
        mobilePortalLinks.push({ href: "/rc", label: "Appearing List", icon: ClipboardList });
    }
    if (showIM) {
        mobilePortalLinks.push({ href: "/im", label: "Internal Marks", icon: ClipboardCheck });
    }

    const isDashboard =
        pathname === "/dashboard" ||
        pathname.startsWith("/dashboard/") ||
        pathname === "/rc" ||
        pathname === "/im";
    const isLoginPage = pathname === "/login";
    const isStandalonePage =
        pathname === "/notices" ||
        pathname === "/report" ||
        pathname === "/calculations" ||
        pathname === "/simulator";

    // Dashboard shows tabs, standalone shows its trio, login shows none, everywhere else shows section links.
    const middleLinks = isDashboard ? dashboardTabs : isStandalonePage ? STANDALONE_LINKS : PUBLIC_LINKS;
    const showMobilePills = isDashboard && mobilePortalLinks.length > 0;
    const mobileMenuLinks = showMobilePills
        ? middleLinks.filter((link) => link.href !== "/rc" && link.href !== "/im")
        : middleLinks;
    const authHref = loggedIn ? "/dashboard" : "/login";
    const authLabel = loggedIn ? "Dashboard" : "Sign in";

    return (
        <motion.header
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="sticky top-(--status-strip-offset) z-30"
        >
            <div className="relative z-10 border-b border-gold-border bg-surface-deep/85 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
                <Link href="/" title="Go to Homepage" aria-label="Anviksha home" className="flex items-center gap-2 shrink-0 group">
                    <Image
                        src="/navbar-logo.png"
                        alt="Anviksha"
                        width={160}
                        height={44}
                        className="logo-dark object-contain h-8 w-auto transition-opacity group-hover:opacity-85"
                        priority
                    />
                    {/* Dark-ink logo, only shown in light mode (see globals.css) */}
                    <Image
                        src="/navbar-logo-light.png"
                        alt=""
                        width={160}
                        height={44}
                        className="logo-light object-contain h-8 w-auto transition-opacity group-hover:opacity-85"
                    />
                </Link>

                <nav aria-label="Primary" className="hidden items-center gap-1 xl:gap-1.5 font-mono text-xs xl:text-sm font-semibold lg:flex">
                    {isDashboard ? (
                        dashboardTabs.map((tab) => {
                            const isActive = pathname === tab.href;
                            return (
                                <Link
                                    key={tab.label}
                                    href={tab.href}
                                    prefetch={false}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`whitespace-nowrap px-2 xl:px-3 py-2 transition-colors ${isActive ? "text-foreground" : "text-foreground-secondary hover:text-foreground"}`}
                                >
                                    {tab.label}
                                </Link>
                            );
                        })
                    ) : isStandalonePage ? (
                        STANDALONE_LINKS.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`px-3 py-2 transition-colors ${isActive ? "text-foreground" : "text-foreground-secondary hover:text-foreground"}`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })
                    ) : !isLoginPage ? (
                        PUBLIC_LINKS.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`px-3 py-2 transition-colors ${isActive ? "text-foreground" : "text-foreground-secondary hover:text-foreground"}`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })
                    ) : null}
                </nav>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* On the dashboard the top bar is crowded on phones, so there the button lives in the menu instead */}
                    <ThemeToggle className={isDashboard ? "max-sm:hidden" : ""} />
                    {isDashboard ? (
                        <div className="flex items-center gap-1 rounded-full border border-border-strong bg-surface p-1 shadow-xs">
                            <Link
                                href="/notices"
                                title="Live GGSIPU Result Circulars & Date-Sheets"
                                aria-label="Live Circulars"
                                className="flex items-center gap-1.5 rounded-full px-2 sm:px-2.5 py-1.5 text-xs font-mono font-semibold text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-gold"
                            >
                                <Bell size={13} className="text-gold" aria-hidden="true" />
                                <span className="hidden md:inline">Notices</span>
                            </Link>

                            <Link
                                href="/calculations"
                                title="How Calculations Work"
                                aria-label="How Calculations Work"
                                className="flex items-center gap-1.5 rounded-full px-2 sm:px-2.5 py-1.5 text-xs font-mono font-semibold text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-gold"
                            >
                                <HelpCircle size={13} aria-hidden="true" />
                                <span className="hidden sm:inline">Calculation Guide</span>
                            </Link>

                            <Link
                                href="/"
                                title="Go to Homepage"
                                aria-label="Go to Homepage"
                                className="flex items-center gap-1.5 rounded-full px-2 sm:px-2.5 py-1.5 text-xs font-mono font-semibold text-foreground-secondary transition-colors hover:bg-surface-elevated hover:text-gold"
                            >
                                <Home size={13} aria-hidden="true" />
                                <span className="hidden sm:inline">Home</span>
                            </Link>

                            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border-strong" />
                            <LogoutButton />
                        </div>
                    ) : isLoginPage ? (
                        <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-foreground-muted">
                            <ShieldCheck size={14} className="text-positive" aria-hidden="true" />
                            <span className="font-mono text-[11px]">Secure Access</span>
                        </div>
                    ) : (
                        <Link
                            href={authHref}
                            prefetch={false}
                            className="hidden sm:inline-flex items-center justify-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 py-2 font-mono text-xs font-semibold whitespace-nowrap text-foreground-secondary transition-colors hover:border-gold-border hover:text-gold"
                        >
                            {authLabel}
                        </Link>
                    )}

                    {!isLoginPage && (
                    <button
                        type="button"
                        aria-expanded={open}
                        aria-controls="mobile-nav"
                        aria-label={open ? "Close menu" : "Open menu"}
                        onClick={() => setOpen(!open)}
                        className="inline-flex size-9 items-center justify-center rounded-md border border-border-strong bg-surface text-foreground-secondary transition-colors hover:border-gold-border hover:text-gold lg:hidden"
                    >
                        <motion.span
                            key={open ? "close" : "open"}
                            initial={{ rotate: open ? -45 : 45, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            transition={{ duration: 0.18 }}
                            className="inline-flex items-center justify-center"
                        >
                            {open ? <X size={16} /> : <Menu size={16} />}
                        </motion.span>
                    </button>
                    )}
                </div>
                </div>
            </div>

            <AnimatePresence initial={false}>
                {showMobilePills && (
                    <motion.div
                        initial={{ y: "-100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "-100%", opacity: 0 }}
                        transition={{ duration: 0.24, ease: "easeOut" }}
                        className="relative z-0 overflow-hidden border-b border-border-strong/80 bg-linear-to-b from-surface-deep/95 to-surface/85 backdrop-blur-xl shadow-[inset_0_4px_8px_-2px_rgba(0,0,0,0.28),0_6px_16px_-10px_rgba(0,0,0,0.5)] lg:hidden"
                    >
                        {/* Flush mobile tab strip sliding under navbar border */}
                        <nav
                            aria-label="Quick portal links"
                            className={`relative grid w-full divide-x divide-border/60 ${
                                mobilePortalLinks.length === 2 ? "grid-cols-2" : "grid-cols-1"
                            }`}
                        >
                            {mobilePortalLinks.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        prefetch={false}
                                        aria-current={isActive ? "page" : undefined}
                                        className={`relative flex h-10 min-w-0 items-center justify-center gap-2 whitespace-nowrap px-3 font-mono text-xs font-medium transition-colors ${
                                            isActive
                                                ? "bg-linear-to-b from-gold-surface/40 to-transparent text-gold"
                                                : "text-foreground-secondary active:bg-surface-elevated/60 hover:text-foreground"
                                        }`}
                                    >
                                        <Icon size={13} className="shrink-0" aria-hidden="true" />
                                        <span className="truncate">{item.label}</span>
                                        {mobilePortalLinks.length === 1 && (
                                            <ArrowRight size={13} className="shrink-0 text-gold" aria-hidden="true" />
                                        )}
                                        {isActive && (
                                            <motion.span
                                                layoutId="mobile-portal-underline"
                                                transition={{ duration: 0.22, ease: "easeOut" }}
                                                className="absolute inset-x-8 bottom-0 h-0.5 rounded-full bg-gold"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="relative z-0 overflow-hidden border-b border-border bg-background/95 backdrop-blur-xl lg:hidden"
                    >
                        <nav
                            id="mobile-nav"
                            aria-label="Mobile"
                            className="mx-auto flex max-w-7xl flex-col px-4 py-2 sm:px-6"
                        >
                            {isDashboard && (
                                <div className="flex items-center justify-between border-b border-border-subtle py-2 font-mono text-xs font-semibold text-foreground-secondary sm:hidden">
                                    Theme
                                    <ThemeToggle />
                                </div>
                            )}
                            {mobileMenuLinks.map((link) => (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    prefetch={isDashboard ? false : undefined}
                                    onClick={() => setOpen(false)}
                                    aria-current={pathname === link.href ? "page" : undefined}
                                    className="block border-b border-border-subtle py-3.5 font-mono text-xs font-semibold text-foreground-secondary transition-colors hover:text-gold"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            {isDashboard ? (
                                <>
                                    <Link
                                        href="/notices"
                                        onClick={() => setOpen(false)}
                                        className="block border-b border-border-subtle py-3.5 font-mono text-xs font-semibold text-foreground-secondary transition-colors hover:text-gold"
                                    >
                                        Notices
                                    </Link>
                                    <Link
                                        href="/calculations"
                                        onClick={() => setOpen(false)}
                                        className="block border-b border-border-subtle py-3.5 font-mono text-xs font-semibold text-foreground-secondary transition-colors hover:text-gold"
                                    >
                                        How Calculations Work
                                    </Link>
                                </>
                            ) : isLoginPage ? null : (
                                <Link
                                    href={authHref}
                                    prefetch={false}
                                    onClick={() => setOpen(false)}
                                    className="block py-3.5 font-mono text-xs font-semibold text-gold"
                                >
                                    {authLabel}
                                </Link>
                            )}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
