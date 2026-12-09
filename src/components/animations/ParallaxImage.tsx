"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface ParallaxImageProps {
  src: string;
  alt: string;
  /** Subtle vertical travel percentage on desktop (default 6%) */
  strength?: number;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

/**
 * Subtle scroll-linked parallax image inside a clipped frame.
 * Automatically disables vertical travel on mobile viewports & reduced-motion settings
 * to keep mobile scrolling light and avoid layout shifts.
 */
export function ParallaxImage({
  src,
  alt,
  strength = 6,
  className,
  imgClassName,
  priority = false,
}: ParallaxImageProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start end", "end start"],
  });

  const activeStrength = !prefersReduced && isDesktop ? strength : 0;
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${activeStrength}%`, `${activeStrength}%`]
  );

  return (
    <div
      ref={wrapperRef}
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        style={{
          y,
          scale: activeStrength > 0 ? 1 + (activeStrength * 2.2) / 100 : 1,
        }}
        className={cn(
          "h-full w-full object-cover will-change-transform",
          imgClassName
        )}
      />
    </div>
  );
}
