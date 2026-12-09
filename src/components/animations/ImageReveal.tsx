"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CINEMATIC_EASE } from "./SectionReveal";

interface ImageRevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: "up" | "down" | "left" | "right";
  className?: string;
}

const CLIP_INITIAL: Record<NonNullable<ImageRevealProps["direction"]>, string> = {
  up: "inset(14% 0% 0% 0%)",
  down: "inset(0% 0% 14% 0%)",
  left: "inset(0% 12% 0% 0%)",
  right: "inset(0% 0% 0% 12%)",
};

/**
 * Cinematic clip-path mask reveal paired with gentle settle scale (1.07 -> 1.0).
 * Falls back cleanly to a light opacity fade when prefers-reduced-motion is enabled.
 */
export function ImageReveal({
  children,
  delay = 0,
  duration = 0.95,
  direction = "up",
  className,
}: ImageRevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : {
              opacity: 0,
              clipPath: CLIP_INITIAL[direction],
            }
      }
      whileInView={
        prefersReduced
          ? { opacity: 1 }
          : {
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0%)",
            }
      }
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: prefersReduced ? 0.3 : duration,
        delay,
        ease: CINEMATIC_EASE,
      }}
      className={cn("overflow-hidden", className)}
    >
      <motion.div
        initial={prefersReduced ? false : { scale: 1.07 }}
        whileInView={prefersReduced ? undefined : { scale: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{
          duration: duration * 1.15,
          delay,
          ease: CINEMATIC_EASE,
        }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
