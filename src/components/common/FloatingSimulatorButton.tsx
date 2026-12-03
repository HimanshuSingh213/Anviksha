"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const PHRASES = ["Semester Simulator", "Plan Your CGPA", "Predict Next Sem"];

// Snappy fixed-width blur-reveal + vertical flip label
function AnimatedLabel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % PHRASES.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const phrase = PHRASES[index];

  return (
    <div className="flex h-4 md:h-5 w-34 md:w-38.5 items-center overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.span
          key={phrase}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.14, ease: "easeOut" }}
          className="inline-flex font-mono text-xs md:text-[13px] font-semibold tracking-tight text-foreground whitespace-nowrap"
        >
          {phrase.split("").map((char, i) => (
            <motion.span
              key={`${phrase}-${i}`}
              initial={{ opacity: 0, y: 3, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.16, delay: i * 0.009, ease: "easeOut" }}
              className="inline-block"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

// Rising GPA bars + diagonal trend curve drawn smoothly on hover
function SimulatorIcon({ hovered }: { hovered: boolean }) {
  const bars = [
    { x: 4, baseHeight: 6, hoverHeight: 9.5, fill: "#f2efea", opacity: 0.55 },
    { x: 10, baseHeight: 10, hoverHeight: 13.5, fill: "#f2efea", opacity: 0.85 },
    { x: 16, baseHeight: 14, hoverHeight: 17, fill: "#e4c67c", opacity: 1 },
  ];

  return (
    <svg className="relative z-10 size-5.25 md:size-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {bars.map((bar, i) => (
        <motion.rect
          key={bar.x}
          x={bar.x}
          width="4"
          rx="1.5"
          fill={bar.fill}
          opacity={bar.opacity}
          animate={
            hovered
              ? { y: 20.5 - bar.hoverHeight, height: bar.hoverHeight }
              : {
                  y: [20.5 - bar.baseHeight, 20.5 - (bar.baseHeight + 1.5), 20.5 - bar.baseHeight],
                  height: [bar.baseHeight, bar.baseHeight + 1.5, bar.baseHeight],
                }
          }
          transition={
            hovered
              ? { type: "spring", stiffness: 420, damping: 18, delay: i * 0.04 }
              : {
                  duration: 2.2,
                  repeat: Infinity,
                  repeatDelay: 1.5,
                  delay: i * 0.18,
                  ease: "easeInOut",
                }
          }
        />
      ))}

      <motion.path
        d="M5 10.5 L11.5 6.5 L18 2.5"
        stroke="#e4c67c"
        strokeWidth="1.8"
        strokeLinecap="round"
        initial={false}
        animate={{
          pathLength: hovered ? 1 : 0,
          opacity: hovered ? 1 : 0,
        }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      />
    </svg>
  );
}

export default function FloatingSimulatorButton() {
  const pathname = usePathname();
  const [autoOpen, setAutoOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Auto-show after 8s, stay open for 8.5s, then repeat every ~30s gap
  useEffect(() => {
    setAutoOpen(false);
    if (!pathname || pathname === "/simulator" || pathname === "/login") return;

    let hideTimer: ReturnType<typeof setTimeout>;
    let gapInterval: ReturnType<typeof setInterval>;

    const showTip = () => {
      setAutoOpen(true);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setAutoOpen(false), 8500);
    };

    const initialTimer = setTimeout(() => {
      showTip();
      gapInterval = setInterval(showTip, 38000);
    }, 8000);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(hideTimer);
      clearInterval(gapInterval);
    };
  }, [pathname]);

  if (!pathname || pathname === "/simulator" || pathname === "/login") {
    return null;
  }

  const showTooltip = autoOpen || hovered;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 flex items-center print:hidden"
    >
      {/* Clean glass tooltip with 45deg arrow and centered right pointer */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, x: 10, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: 10, scale: 0.96, filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 340, damping: 24 }}
            role="tooltip"
            className="absolute right-[calc(100%+12px)] md:right-[calc(100%+14px)] top-1/2 -translate-y-1/2"
          >
            <Link
              href="/simulator"
              onClick={() => {
                setAutoOpen(false);
                setHovered(false);
              }}
              className="group/tip relative flex items-center gap-3 rounded-xl border border-gold-border/70 bg-surface-elevated px-4 py-2.5 md:px-4.5 md:py-3 shadow-[0_12px_32px_rgba(0,0,0,0.2)] transition-colors hover:border-gold"
            >
              <AnimatedLabel />
              <ArrowUpRight
                className="size-3.5 md:size-4 shrink-0 text-gold transition-transform duration-200 group-hover/tip:translate-x-0.5 group-hover/tip:-translate-y-0.5"
                aria-hidden="true"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -right-1.25 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-r border-t border-gold-border/70 bg-surface-elevated"
              />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* High-contrast circular FAB with balloon swell on entrance & timed nudge */}
      <motion.div
        whileHover={{ scale: 1.07, y: -2 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: "spring", stiffness: 420, damping: 18 }}
      >
        <motion.div
          initial={{ scale: 0.6 }}
          animate={
            autoOpen && !hovered
              ? { scale: [1, 1.26, 0.95, 1] }
              : { scale: [0.6, 1.24, 0.96, 1] }
          }
          transition={{ duration: 0.72, times: [0, 0.45, 0.78, 1], ease: "easeOut" }}
        >
          {/* Dense ambient gold glow behind the medallion */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-full bg-[#c9a961]/45 blur-md transition-opacity duration-300 group-hover:bg-[#e4c67c]/65"
          />

          <Link
            href="/simulator"
            aria-label="Open Semester Simulator"
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            onClick={() => {
              setAutoOpen(false);
              setHovered(false);
            }}
            className="group relative flex size-12.5 md:size-14.5 items-center justify-center rounded-full p-0.5 shadow-[0_14px_34px_rgba(0,0,0,0.5),0_0_18px_rgba(201,169,97,0.65),0_0_36px_rgba(201,169,97,0.45)] transition-shadow hover:shadow-[0_18px_40px_rgba(0,0,0,0.55),0_0_24px_rgba(228,198,124,0.85),0_0_48px_rgba(201,169,97,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {/* Rotating metallic gold conic border ring */}
            <motion.span
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: hovered ? 2.4 : 6, repeat: Infinity, ease: "linear" }}
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(201,169,97,0.55) 0deg, #f5de9e 75deg, rgba(201,169,97,0.55) 160deg, #e4c67c 255deg, rgba(201,169,97,0.55) 360deg)",
              }}
              className="pointer-events-none absolute inset-0 rounded-full"
            />

            {/* Obsidian inner core */}
            <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-linear-to-b from-[#1b1915] to-[#0a0a0c]">
              <motion.span
                aria-hidden="true"
                initial={{ x: "-130%", opacity: 0 }}
                animate={hovered ? { x: "140%", opacity: [0, 0.35, 0] } : { x: "-130%", opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-20 bg-linear-to-r from-transparent via-[#e4c67c]/45 to-transparent"
              />
              <SimulatorIcon hovered={hovered} />
            </span>
          </Link>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
