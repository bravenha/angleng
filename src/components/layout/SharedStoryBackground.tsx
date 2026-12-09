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
 * Shared cinematic editorial canvas anchored to the Story aesthetic:
 * layered warm cream-to-linen gradient, subtle scroll-driven radial glow washes,
 * archival film grain, soft edge vignette, and quiet architectural hairline rules.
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

  const topGlowY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : 120]);
  const midGlowY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : -110]);
  const lowGlowY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : 90]);

  return (
    <div
      ref={containerRef}
      className={cn("relative isolate min-h-screen overflow-x-clip", className)}
      style={{
        background:
          "linear-gradient(180deg, #F8F5F0 0%, #F4EDE4 28%, #F8F5F0 58%, #F2EAE0 84%, #F8F5F0 100%)",
      }}
    >
      {/* Fixed / Sticky Atmospheric Backdrop Layers */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        {/* Top atmospheric burgundy-rose halo echoing Opening Curtain warmth */}
        <motion.div
          style={{ y: topGlowY }}
          className={cn(
            "absolute -top-44 left-1/2 h-[640px] w-[980px] -translate-x-1/2 rounded-full blur-[120px] will-change-transform",
            variant === "journey" && "bg-[radial-gradient(circle,rgba(201,155,155,0.26)_0%,rgba(84,46,54,0.09)_48%,transparent_72%)]",
            variant === "gallery" && "bg-[radial-gradient(circle,rgba(233,224,213,0.75)_0%,rgba(201,155,155,0.22)_46%,transparent_72%)]",
            variant === "moments" && "bg-[radial-gradient(circle,rgba(84,46,54,0.14)_0%,rgba(201,155,155,0.24)_45%,transparent_72%)]",
            variant === "story" && "bg-[radial-gradient(circle,rgba(201,155,155,0.22)_0%,rgba(84,46,54,0.07)_50%,transparent_72%)]"
          )}
        />

        {/* Mid-page organic rose & warm linen light drift */}
        <motion.div
          style={{ y: midGlowY }}
          className="absolute top-[34%] -left-48 hidden h-[580px] w-[580px] rounded-full bg-[radial-gradient(circle,rgba(201,155,155,0.18)_0%,rgba(233,224,213,0.28)_50%,transparent_72%)] blur-[100px] will-change-transform md:block"
        />

        <motion.div
          style={{ y: lowGlowY }}
          className="absolute top-[58%] -right-44 hidden h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(84,46,54,0.1)_0%,rgba(201,155,155,0.16)_48%,transparent_72%)] blur-[110px] will-change-transform md:block"
        />

        {/* Bottom warm champagne light before footer */}
        <div className="absolute right-0 bottom-0 left-0 h-[420px] bg-[radial-gradient(ellipse_70%_70%_at_50%_100%,rgba(201,155,155,0.18)_0%,rgba(233,224,213,0.32)_45%,transparent_78%)]" />

        {/* Subtle fine botanical/archival geometric line ornament top-right & top-left */}
        <svg
          className="absolute top-20 right-6 hidden h-64 w-64 text-[#542E36]/[0.07] lg:block"
          viewBox="0 0 240 240"
          fill="none"
        >
          <circle cx="165" cy="75" r="95" stroke="currentColor" strokeWidth="0.75" />
          <circle cx="165" cy="75" r="64" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 6" />
          <path d="M40 200 C95 145, 130 120, 220 35" stroke="currentColor" strokeWidth="0.75" />
        </svg>

        <svg
          className="absolute top-[46%] left-4 hidden h-72 w-72 text-[#542E36]/[0.06] lg:block"
          viewBox="0 0 260 260"
          fill="none"
        >
          <path d="M20 130 A110 110 0 0 1 240 130" stroke="currentColor" strokeWidth="0.75" />
          <path d="M48 130 A82 82 0 0 1 212 130" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 5" />
          <line x1="130" y1="12" x2="130" y2="248" stroke="currentColor" strokeWidth="0.6" />
        </svg>

        {/* Quiet architectural margin hairlines (desktop editorial spread frame) */}
        <div className="mx-auto hidden h-full max-w-[1380px] border-x border-[#542E36]/[0.06] xl:block" />

        {/* Subtle paper dot texture */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(84, 46, 54, 0.032) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Archival film grain overlay */}
        <div className="story-film-grain absolute inset-0 opacity-[0.035] mix-blend-multiply" />

        {/* Soft edge vignette */}
        <div className="story-vignette absolute inset-0" />
      </div>

      {children}
    </div>
  );
}
