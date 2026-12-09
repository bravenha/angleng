"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import type { SiteConfig } from "@/types/database";
import { calculateTimeTogether } from "@/lib/utils";
import { Reveal } from "@/components/animations/Reveal";

interface StatCardItem {
  label: string;
  sublabel: string;
  numericValue?: number;
  textValue?: string;
}

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return <span ref={ref}>{display.toLocaleString("en-US")}</span>;
}

export function OurNumbers({
  config,
  counts,
}: {
  config: SiteConfig;
  counts: {
    chaptersCount: number;
    memoriesCount: number;
    photosCount: number;
    videosCount: number;
  };
}) {
  const autoTime = calculateTimeTogether(config.general.anniversary_date);
  const years = config.stats.auto_calculate_time
    ? autoTime.years
    : config.stats.years_override ?? autoTime.years;
  const days = config.stats.auto_calculate_time
    ? autoTime.days
    : config.stats.days_override ?? autoTime.days;

  const uploadedTotal = counts.photosCount + counts.videosCount;
  const combinedMedia =
    config.stats.combined_media_base !== null &&
    config.stats.combined_media_base !== undefined
      ? config.stats.combined_media_base +
        (config.stats.include_uploaded_in_combined ? uploadedTotal : 0)
      : uploadedTotal > 0
        ? uploadedTotal
        : null;

  const items: StatCardItem[] = [];

  if (years !== null && years > 0) {
    items.push({
      numericValue: years,
      label: years === 1 ? "Year Together" : "Years Together",
      sublabel: "And counting every sunrise",
    });
  }

  if (days !== null && days > 0) {
    items.push({
      numericValue: days,
      label: "Days Side by Side",
      sublabel: config.general.anniversary_date
        ? `Since ${config.general.anniversary_date}`
        : "Every single one treasured",
    });
  }

  if (combinedMedia !== null && combinedMedia > 0) {
    items.push({
      numericValue: combinedMedia,
      label: "Photos & Videos",
      sublabel: "Fragments of time kept forever",
    });
  }

  if (counts.videosCount > 0) {
    items.push({
      numericValue: counts.videosCount,
      label: counts.videosCount === 1 ? "Archived Video" : "Archived Videos",
      sublabel: "Moving memories in this gallery",
    });
  }

  if (config.stats.trips_label && config.stats.trips_label.trim()) {
    items.push({
      textValue: config.stats.trips_label.trim(),
      label: "Journeys Shared",
      sublabel: "Near, far, and unplanned",
    });
  }

  if (config.stats.memories_label && config.stats.memories_label.trim()) {
    items.push({
      textValue: config.stats.memories_label.trim(),
      label: "Little Memories",
      sublabel: "Too precious to ever finish counting",
    });
  }

  if (items.length === 0) return null;

  return (
    <section className="relative overflow-hidden border-y border-[#F8F5F0]/12 bg-[#43222A]/85 py-24 text-[#F8F5F0] sm:py-32">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(circle at 15% 20%, rgba(201,155,155,0.45), transparent 45%), radial-gradient(circle at 85% 80%, rgba(233,224,213,0.18), transparent 50%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium tracking-[0.32em] text-[#C99B9B] uppercase">
            Our Numbers
          </p>
          <h2 className="mt-3 font-serif text-4xl font-light sm:text-6xl">
            Four Years Together
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#E9E0D5]/80 sm:text-base">
            Time passes quietly when you spend it with the right person — until
            you pause and look back at how much life we have already shared.
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((stat, idx) => (
            <Reveal
              key={stat.label}
              delay={idx * 0.08}
              className="rounded-2xl border border-[#F8F5F0]/12 bg-[#F8F5F0]/[0.04] p-8 text-center backdrop-blur-sm transition-colors duration-300 hover:border-[#C99B9B]/45 hover:bg-[#F8F5F0]/[0.07]"
            >
              <div className="font-serif text-5xl font-light tracking-tight text-[#F8F5F0] sm:text-6xl">
                {stat.numericValue !== undefined ? (
                  <AnimatedNumber value={stat.numericValue} />
                ) : (
                  <span className="italic text-[#E9E0D5]">{stat.textValue}</span>
                )}
              </div>
              <p className="mt-4 text-xs font-medium tracking-[0.24em] text-[#C99B9B] uppercase">
                {stat.label}
              </p>
              <p className="mt-1.5 text-xs text-[#E9E0D5]/65">{stat.sublabel}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
