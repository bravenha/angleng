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

const STAR_GLINTS = [
  { left: "8%", top: "11%", size: 12, delay: 0, duration: 5.5 },
  { left: "91%", top: "16%", size: 14, delay: 1.3, duration: 6.2 },
  { left: "16%", top: "33%", size: 10, delay: 2.1, duration: 5.8 },
  { left: "85%", top: "42%", size: 13, delay: 0.7, duration: 6.8 },
  { left: "10%", top: "61%", size: 11, delay: 1.8, duration: 6.0 },
  { left: "89%", top: "71%", size: 14, delay: 0.4, duration: 5.6 },
  { left: "19%", top: "86%", size: 10, delay: 2.4, duration: 6.5 },
  { left: "79%", top: "91%", size: 12, delay: 1.1, duration: 6.1 },
];

const BOKEH_DOTS = [
  { left: "24%", top: "9%", size: 4, opacity: 0.28 },
  { left: "73%", top: "13%", size: 5, opacity: 0.22 },
  { left: "6%", top: "24%", size: 6, opacity: 0.18 },
  { left: "94%", top: "31%", size: 4, opacity: 0.26 },
  { left: "14%", top: "49%", size: 5, opacity: 0.2 },
  { left: "87%", top: "55%", size: 6, opacity: 0.18 },
  { left: "7%", top: "74%", size: 4, opacity: 0.24 },
  { left: "92%", top: "82%", size: 5, opacity: 0.22 },
  { left: "28%", top: "94%", size: 4, opacity: 0.2 },
];

/**
 * Shared Deep Burgundy velvet canvas painted with subtle fine-art romantic editorial artwork:
 * - Multi-tonal burgundy/plum/dusty-rose watercolor light pools
 * - Sweeping silk-ribbon ink lines drifting smoothly with scroll parallax
 * - Hand-drawn minimalist botanical/floral linework along quiet page margins
 * - Delicate 4-point starlight glints & soft bokeh dust motes (zero emojis)
 * - Archival film grain & velvet vignette keeping all content razor-sharp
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
    [0, prefersReduced ? 0 : 140]
  );
  const midGlowY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReduced ? 0 : -130]
  );
  const lowGlowY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReduced ? 0 : 110]
  );
  const botanicalDriftY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReduced ? 0 : -70]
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
          "linear-gradient(180deg, #542E36 0%, #44222A 22%, #512C35 46%, #3D1D25 72%, #4D2831 100%)",
      }}
    >
      {/* Painted Fine-Art Atmospheric Layers */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        {/* 1. Multi-tonal Watercolor Light Pools */}
        <motion.div
          style={{ y: topGlowY }}
          className={cn(
            "absolute -top-32 left-1/2 h-[680px] w-[1120px] -translate-x-1/2 rounded-full blur-[110px] will-change-transform",
            variant === "story" &&
              "bg-[radial-gradient(circle,rgba(218,170,170,0.34)_0%,rgba(233,224,213,0.12)_42%,transparent_72%)]",
            variant === "journey" &&
              "bg-[radial-gradient(circle,rgba(218,170,170,0.30)_0%,rgba(154,88,102,0.26)_46%,transparent_72%)]",
            variant === "gallery" &&
              "bg-[radial-gradient(circle,rgba(233,224,213,0.20)_0%,rgba(201,155,155,0.28)_45%,transparent_72%)]",
            variant === "moments" &&
              "bg-[radial-gradient(circle,rgba(218,170,170,0.34)_0%,rgba(128,64,78,0.26)_48%,transparent_74%)]"
          )}
        />

        {/* Upper-left warm rose lamp bloom */}
        <div
          className="absolute top-0 left-0 h-[580px] w-[620px] opacity-55"
          style={{
            background:
              "radial-gradient(circle at 18% 20%, rgba(214,166,166,0.38), rgba(124,62,74,0.15) 42%, transparent 65%)",
          }}
        />

        {/* Mid-page warm rose & champagne watercolor drifts */}
        <motion.div
          style={{ y: midGlowY }}
          className="absolute top-[28%] -left-40 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(214,166,166,0.24)_0%,rgba(233,224,213,0.10)_46%,transparent_72%)] blur-[105px] will-change-transform"
        />

        <motion.div
          style={{ y: lowGlowY }}
          className="absolute top-[52%] -right-40 h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(233,224,213,0.16)_0%,rgba(201,155,155,0.24)_48%,transparent_72%)] blur-[115px] will-change-transform"
        />

        <div
          className="absolute top-[74%] left-[15%] h-[500px] w-[680px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(201,155,155,0.20) 0%, rgba(36,14,20,0.28) 55%, transparent 78%)",
          }}
        />

        {/* 2. Flowing Silk-Ribbon Brushstroke Curves spanning the page height */}
        <svg
          className="absolute inset-0 h-full w-full opacity-85"
          viewBox="0 0 1440 2400"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="silkRibbonA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8F5F0" stopOpacity="0" />
              <stop offset="25%" stopColor="#DFB7B7" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#F8F5F0" stopOpacity="0.16" />
              <stop offset="85%" stopColor="#DFB7B7" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#F8F5F0" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="silkRibbonB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DFB7B7" stopOpacity="0" />
              <stop offset="30%" stopColor="#F8F5F0" stopOpacity="0.14" />
              <stop offset="65%" stopColor="#DFB7B7" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#F8F5F0" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M-80 180 C260 320, 120 680, 480 860 C840 1040, 1220 920, 1520 1180"
            stroke="url(#silkRibbonA)"
            strokeWidth="1.25"
          />
          <path
            d="M-60 210 C290 350, 150 710, 510 890 C870 1070, 1240 950, 1540 1210"
            stroke="url(#silkRibbonA)"
            strokeWidth="0.65"
            strokeDasharray="4 8"
          />
          <path
            d="M1520 420 C1140 580, 1280 1080, 860 1320 C440 1560, 180 1480, -80 1760"
            stroke="url(#silkRibbonB)"
            strokeWidth="1.15"
          />
          <path
            d="M-80 1580 C340 1760, 580 1980, 960 2060 C1220 2120, 1360 2260, 1520 2360"
            stroke="url(#silkRibbonA)"
            strokeWidth="1.1"
          />
        </svg>

        {/* 3. Hand-Drawn Fine-Line Botanical & Orbital Ornaments along quiet margins */}
        <motion.div
          style={{ y: botanicalDriftY }}
          className="absolute inset-0 will-change-transform"
        >
          {/* Top-right delicate botanical sprig & celestial rings */}
          <svg
            className="absolute top-16 -right-8 h-80 w-80 text-[#F8F5F0]/[0.14] sm:right-2 sm:h-96 sm:w-96"
            viewBox="0 0 320 320"
            fill="none"
          >
            <circle cx="215" cy="105" r="102" stroke="currentColor" strokeWidth="0.8" />
            <circle
              cx="215"
              cy="105"
              r="72"
              stroke="#DFB7B7"
              strokeOpacity="0.45"
              strokeWidth="0.7"
              strokeDasharray="3 7"
            />
            {/* Minimal fine-line botanical stem & leaves */}
            <path
              d="M72 276 C125 220, 165 170, 232 68"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M148 188 C122 178, 110 158, 118 136 C138 144, 152 162, 148 188 Z"
              stroke="#DFB7B7"
              strokeOpacity="0.65"
              strokeWidth="0.9"
            />
            <path
              d="M178 148 C206 142, 224 152, 230 172 C206 176, 186 168, 178 148 Z"
              stroke="#DFB7B7"
              strokeOpacity="0.65"
              strokeWidth="0.9"
            />
            <path
              d="M198 116 C176 104, 170 84, 180 66 C198 76, 206 94, 198 116 Z"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <path
              d="M114 230 C140 228, 160 238, 166 258 C142 260, 122 250, 114 230 Z"
              stroke="currentColor"
              strokeWidth="0.85"
            />
          </svg>

          {/* Upper-left minimal floral arc & fine leaf stem */}
          <svg
            className="absolute top-[18%] -left-10 h-72 w-72 text-[#DFB7B7]/[0.18] sm:left-0 sm:h-88 sm:w-88"
            viewBox="0 0 300 300"
            fill="none"
          >
            <path
              d="M20 40 C90 95, 132 168, 148 268"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M78 106 C106 94, 130 98, 146 116 C122 128, 96 126, 78 106 Z"
              stroke="#F8F5F0"
              strokeOpacity="0.45"
              strokeWidth="0.85"
            />
            <path
              d="M110 164 C80 166, 60 180, 52 204 C80 202, 102 188, 110 164 Z"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <path
              d="M132 214 C158 206, 178 214, 190 234 C166 240, 144 234, 132 214 Z"
              stroke="#F8F5F0"
              strokeOpacity="0.4"
              strokeWidth="0.85"
            />
            <circle cx="80" cy="160" r="118" stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.65" />
          </svg>

          {/* Mid-right celestial crescent & olive branch */}
          <svg
            className="absolute top-[48%] -right-12 hidden h-88 w-88 text-[#F8F5F0]/[0.12] md:block"
            viewBox="0 0 320 320"
            fill="none"
          >
            <path
              d="M280 36 A130 130 0 0 0 92 260"
              stroke="currentColor"
              strokeWidth="0.85"
            />
            <path
              d="M284 74 A98 98 0 0 0 132 246"
              stroke="#DFB7B7"
              strokeOpacity="0.55"
              strokeWidth="0.7"
              strokeDasharray="2 6"
            />
            <path
              d="M250 282 C202 222, 186 154, 212 62"
              stroke="#DFB7B7"
              strokeOpacity="0.55"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
            <path
              d="M198 158 C170 144, 158 124, 166 102 C188 112, 200 134, 198 158 Z"
              stroke="currentColor"
              strokeWidth="0.85"
            />
            <path
              d="M206 208 C232 194, 254 198, 268 216 C244 228, 222 224, 206 208 Z"
              stroke="#DFB7B7"
              strokeOpacity="0.55"
              strokeWidth="0.85"
            />
          </svg>

          {/* Lower-left fine botanical rosebud linework */}
          <svg
            className="absolute top-[74%] -left-8 h-76 w-76 text-[#DFB7B7]/[0.16] sm:left-2"
            viewBox="0 0 300 300"
            fill="none"
          >
            <path
              d="M42 274 C82 212, 118 154, 190 78"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <path
              d="M112 170 C84 160, 70 140, 76 116 C98 126, 114 146, 112 170 Z"
              stroke="#F8F5F0"
              strokeOpacity="0.4"
              strokeWidth="0.85"
            />
            <path
              d="M148 126 C176 122, 194 132, 202 152 C176 156, 156 146, 148 126 Z"
              stroke="currentColor"
              strokeWidth="0.85"
            />
            {/* Minimal abstract lotus/rose petals at tip */}
            <path
              d="M190 78 C184 58, 196 42, 212 36 C214 54, 206 70, 190 78 Z"
              stroke="#F8F5F0"
              strokeOpacity="0.55"
              strokeWidth="0.9"
            />
            <path
              d="M190 78 C206 70, 222 72, 232 84 C216 92, 200 90, 190 78 Z"
              stroke="#DFB7B7"
              strokeOpacity="0.6"
              strokeWidth="0.9"
            />
          </svg>
        </motion.div>

        {/* 4. Subtle 4-Point Editorial Starlight Glints & Soft Bokeh Dust */}
        {STAR_GLINTS.map((star, idx) => (
          <motion.svg
            key={`star-${idx}`}
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
            }}
            animate={
              prefersReduced
                ? undefined
                : {
                    opacity: [0.16, 0.52, 0.16],
                    scale: [0.88, 1.12, 0.88],
                  }
            }
            transition={{
              duration: star.duration,
              delay: star.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            viewBox="0 0 24 24"
            fill="none"
            className="absolute text-[#F8F5F0]/40"
          >
            <path
              d="M12 2 L13.8 10.2 L22 12 L13.8 13.8 L12 22 L10.2 13.8 L2 12 L10.2 10.2 Z"
              fill="currentColor"
            />
          </motion.svg>
        ))}

        {BOKEH_DOTS.map((dot, idx) => (
          <span
            key={`dot-${idx}`}
            style={{
              left: dot.left,
              top: dot.top,
              width: dot.size,
              height: dot.size,
              opacity: dot.opacity,
            }}
            className="absolute rounded-full bg-[#DFB7B7] blur-[1px]"
          />
        ))}

        {/* Quiet architectural margin hairlines */}
        <div className="mx-auto hidden h-full max-w-[1380px] border-x border-[#F8F5F0]/[0.07] xl:block" />

        {/* Archival film grain overlay */}
        <div className="story-film-grain absolute inset-0 opacity-[0.045] mix-blend-overlay" />

        {/* Soft dark velvet edge vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 52%, rgba(28, 12, 16, 0.38) 100%)",
          }}
        />
      </div>

      {children}
    </div>
  );
}
