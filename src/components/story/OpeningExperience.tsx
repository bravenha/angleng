"use client";

import { motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import type { SiteConfig } from "@/types/database";
import { formatDate } from "@/lib/utils";
import { useEasterEgg } from "@/components/animations/EasterEggProvider";

const PARTICLES = [
  { left: "12%", top: "24%", size: 4, delay: 0, duration: 9 },
  { left: "26%", top: "72%", size: 3, delay: 1.4, duration: 11 },
  { left: "44%", top: "18%", size: 5, delay: 0.6, duration: 10 },
  { left: "63%", top: "78%", size: 3, delay: 2.1, duration: 12 },
  { left: "78%", top: "30%", size: 4, delay: 0.9, duration: 9.5 },
  { left: "88%", top: "64%", size: 3, delay: 1.8, duration: 10.5 },
  { left: "18%", top: "52%", size: 2.5, delay: 2.5, duration: 13 },
  { left: "70%", top: "16%", size: 2.5, delay: 0.3, duration: 11.5 },
];

export function OpeningExperience({
  config,
  onOpenStory,
}: {
  config: SiteConfig;
  onOpenStory: () => void;
}) {
  const { triggerEasterEgg } = useEasterEgg();
  const hasMedia = Boolean(config.openingBackgroundUrl);
  const isVideo = config.opening.background_type === "video";

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#3D1F26] text-[#F8F5F0]"
    >
      {/* Background image/video or velvet burgundy gradient */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {hasMedia && isVideo ? (
          <video
            src={config.openingBackgroundUrl!}
            autoPlay
            muted
            loop
            playsInline
            className="animate-ken-burns h-full w-full object-cover opacity-55"
          />
        ) : hasMedia ? (
          <img
            src={config.openingBackgroundUrl!}
            alt="Opening story backdrop"
            className="animate-ken-burns h-full w-full object-cover opacity-55"
          />
        ) : (
          <div
            className="animate-ken-burns h-full w-full"
            style={{
              background:
                "radial-gradient(circle at 25% 25%, rgba(201,155,155,0.28) 0%, transparent 50%), radial-gradient(circle at 80% 75%, rgba(84,46,54,0.95) 0%, #2B1419 72%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B1419]/65 via-[#3D1F26]/45 to-[#2B1419]/85" />
      </div>

      {/* Subtle floating dust particles */}
      {config.opening.show_particles && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
              animate={{
                y: [0, -28, 0],
                opacity: [0.15, 0.65, 0.15],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute rounded-full bg-[#E9E0D5]/80 blur-[0.5px]"
            />
          ))}
        </div>
      )}

      {/* Editorial frame */}
      <div className="pointer-events-none absolute inset-4 rounded-2xl border border-[#F8F5F0]/12 sm:inset-8" />

      {/* Center Storytelling Content */}
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="text-[11px] font-medium tracking-[0.35em] text-[#C99B9B] uppercase sm:text-xs"
        >
          {config.general.duration_label}
          {config.general.anniversary_date
            ? ` · Since ${formatDate(config.general.anniversary_date)}`
            : ""}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 font-serif text-5xl font-light tracking-wide text-[#F8F5F0] sm:text-7xl md:text-8xl"
        >
          {config.general.partner_one}{" "}
          <button
            type="button"
            onClick={() => triggerEasterEgg()}
            className="cursor-pointer font-serif italic text-[#C99B9B] transition hover:scale-110"
            aria-label="Hidden love note"
          >
            &amp;
          </button>{" "}
          {config.general.partner_two}
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.75 }}
          className="mx-auto my-8 h-px w-24 bg-[#C99B9B]/60"
        />

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.95 }}
          className="mx-auto max-w-xl font-serif text-xl font-light italic leading-relaxed text-[#E9E0D5] sm:text-2xl md:text-3xl"
        >
          &ldquo;{config.opening.headline}&rdquo;
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 1.25 }}
          className="mt-12"
        >
          <button
            type="button"
            onClick={onOpenStory}
            className="group inline-flex items-center gap-3 rounded-full border border-[#E9E0D5]/45 bg-[#F8F5F0]/10 px-8 py-4 text-xs font-medium tracking-[0.26em] text-[#F8F5F0] uppercase backdrop-blur-sm transition-all duration-500 hover:border-[#F8F5F0] hover:bg-[#F8F5F0] hover:text-[#542E36]"
          >
            <span>{config.opening.cta_label || "Open Our Story"}</span>
            <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          </button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 1, delay: 1.6 }}
          className="mt-8 text-[11px] tracking-[0.22em] text-[#E9E0D5]/70 uppercase"
        >
          {config.general.site_title}
        </motion.p>
      </div>
    </motion.section>
  );
}
