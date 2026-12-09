"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

export const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface SectionRevealProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  amount?: number;
}

export function SectionReveal({
  children,
  delay = 0,
  y = 26,
  duration = 0.85,
  amount = 0.14,
  className,
  ...rest
}: SectionRevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{
        duration: prefersReduced ? 0.25 : duration,
        delay,
        ease: CINEMATIC_EASE,
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked text line reveal: slides text gracefully up from behind an editorial baseline.
 */
export function MaskedTextReveal({
  children,
  delay = 0,
  duration = 0.9,
  className,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{
          opacity: 0,
          y: prefersReduced ? 0 : "100%",
        }}
        whileInView={{
          opacity: 1,
          y: "0%",
        }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{
          duration: prefersReduced ? 0.25 : duration,
          delay,
          ease: CINEMATIC_EASE,
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}
