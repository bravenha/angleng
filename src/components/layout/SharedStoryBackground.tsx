"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

export type StoryBackdropVariant = "story" | "journey" | "gallery" | "moments";

interface SharedStoryBackgroundProps {
  children: ReactNode;
  variant?: StoryBackdropVariant;
  className?: string;
}

/**
 * Shared Deep Burgundy velvet canvas matching the "Our Numbers" & Opening Curtain aesthetic:
 * layered burgundy gradient (#542E36 / #46242C / #3A1D24), subtle rose & champagne radial glows
 * with gentle scroll parallax, archival film grain, soft vignette, and delicate ivory hairlines.
 */
export function SharedStoryBackground({
  children,
  variant = "story",
  className,
}: SharedStoryBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const topGlowY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReduced ? 0 : 120]
  );
  const midGlowY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReduced ? 0 : -110]
  );
  const lowGlowY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReduced ? 0 : 90]
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative isolate min-h-screen overflow-x-clip text-[#F8F5F0]",
        className
      )}
      style={{
        background:
          "linear-gradient(180deg, #542E36 0%, #48262E 28%, #522D35 58%, #422229 84%, #4E2A32 100%)",
      }}
    >
      {/* Atmospheric Backdrop Layers */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        {/* Top warm dusty-rose studio glow (echoing Photo 2's Our Numbers radial glow) */}
        <motion.div
          style={{ y: topGlowY }}
          className={cn(
            "absolute -top-36 left-1/2 h-[640px] w-[1040px] -translate-x-1/2 rounded-full blur-[110px] will-change-transform",
            variant === "story" &&
              "bg-[radial-gradient(circle,rgba(201,155,155,0.34)_0%,rgba(233,224,213,0.1)_42%,transparent_72%)]",
            variant === "journey" &&
              "bg-[radial-gradient(circle,rgba(201,155,155,0.30)_0%,rgba(145,84,96,0.22)_46%,transparent_72%)]",
            variant === "gallery" &&
              "bg-[radial-gradient(circle,rgba(233,224,213,0.18)_0%,rgba(201,155,155,0.24)_45%,transparent_72%)]",
            variant === "moments" &&
              "bg-[radial-gradient(circle,rgba(201,155,155,0.32)_0%,rgba(120,62,74,0.24)_48%,transparent_74%)]"
          )}
        />

        {/* Upper-left subtle rose lamp glow matching Photo 2's soft radial bloom */}
        <div
          className="absolute top-0 left-0 h-[560px] w-[560px] opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 22%, rgba(201,155,155,0.42), transparent 58%)",
          }}
        />

        {/* Mid-page organic rose & champagne light drift */}
        <motion.div
          style={{ y: midGlowY }}
          className="absolute top-[34%] -left-48 hidden h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(201,155,155,0.22)_0%,rgba(233,224,213,0.08)_48%,transparent_72%)] blur-[110px] will-change-transform md:block"
        />

        <motion.div
          style={{ y: lowGlowY }}
          className="absolute top-[58%] -right-44 hidden h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(233,224,213,0.14)_0%,rgba(201,155,155,0.2)_48%,transparent_72%)] blur-[120px] will-change-transform md:block"
        />

        {/* Bottom subtle rose shimmer */}
        <div className="absolute right-0 bottom-0 left-0 h-[420px] bg-[radial-gradient(ellipse_70%_70%_at_50%_100%,rgba(201,155,155,0.2)_0%,rgba(43,20,25,0.35)_52%,transparent_80%)]" />

        {/* Subtle fine geometric editorial line ornaments */}
        <svg
          className="absolute top-20 right-6 hidden h-64 w-64 text-[#F8F5F0]/[0.07] lg:block"
          viewBox="0 0 240 240"
          fill="none"
        >
          <circle cx="165" cy="75" r="95" stroke="currentColor" strokeWidth="0.75" />
          <circle
            cx="165"
            cy="75"
            r="64"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeDasharray="3 6"
          />
          <path d="M40 200 C95 145, 130 120, 220 35" stroke="currentColor" strokeWidth="0.75" />
        </svg>

        <svg
          className="absolute top-[46%] left-4 hidden h-72 w-72 text-[#F8F5F0]/[0.06] lg:block"
          viewBox="0 0 260 260"
          fill="none"
        >
          <path d="M20 130 A110 110 0 0 1 240 130" stroke="currentColor" strokeWidth="0.75" />
          <path
            d="M48 130 A82 82 0 0 1 212 130"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeDasharray="2 5"
          />
          <line x1="130" y1="12" x2="130" y2="248" stroke="currentColor" strokeWidth="0.6" />
        </svg>

        {/* Quiet architectural margin hairlines */}
        <div className="mx-auto hidden h-full max-w-[1380px] border-x border-[#F8F5F0]/[0.06] xl:block" />

        {/* Archival film grain overlay */}
        <div className="story-film-grain absolute inset-0 opacity-[0.045] mix-blend-overlay" />

        {/* Soft dark velvet edge vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 52%, rgba(28, 12, 16, 0.36) 100%)",
          }}
        />
      </div>

      {children}
    </div>
  );
}
