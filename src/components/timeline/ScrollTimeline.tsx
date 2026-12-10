"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, BookOpen, Camera } from "lucide-react";
import type { Chapter } from "@/types/database";
import { cn, formatShortDate } from "@/lib/utils";
import { EditorialSectionHeading } from "@/components/layout/EditorialSectionHeading";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { ParallaxImage } from "@/components/animations/ParallaxImage";
import {
  CINEMATIC_EASE,
  MaskedTextReveal,
  SectionReveal,
} from "@/components/animations/SectionReveal";

const CHAPTER_AURA_STYLES = [
  "bg-[radial-gradient(circle_at_30%_45%,rgba(201,155,155,0.22),transparent_65%)]",
  "bg-[radial-gradient(circle_at_70%_45%,rgba(233,224,213,0.12),transparent_65%)]",
  "bg-[radial-gradient(circle_at_28%_50%,rgba(201,155,155,0.18),transparent_65%)]",
  "bg-[radial-gradient(circle_at_72%_50%,rgba(233,224,213,0.14),transparent_65%)]",
];

function TimelineMilestone({
  chapter,
  index,
  total,
}: {
  chapter: Chapter;
  index: number;
  total: number;
}) {
  const rowRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const isEven = index % 2 === 0;
  const chapterNum = String(chapter.chapter_number || index + 1).padStart(
    2,
    "0"
  );

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start end", "end start"],
  });

  const watermarkY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [32, -32]
  );

  const auraClass = CHAPTER_AURA_STYLES[index % CHAPTER_AURA_STYLES.length];

  return (
    <article
      id={`chapter-${chapter.slug}`}
      ref={rowRef}
      data-chapter-index={index}
      className="relative scroll-mt-28 py-8 sm:py-12"
    >
      {/* Subtle chapter-specific atmospheric glow */}
      <div
        className={cn(
          "pointer-events-none absolute -inset-x-6 -inset-y-8 -z-10 rounded-3xl opacity-90",
          auraClass
        )}
        aria-hidden="true"
      />

      {/* Oversized translucent chapter numeral watermark with subtle parallax */}
      <motion.span
        style={{ y: watermarkY }}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-0 -z-10 hidden select-none font-serif text-[11rem] leading-none font-light text-[#F8F5F0]/[0.055] lg:block",
          isEven ? "right-4" : "left-4"
        )}
      >
        {chapterNum}
      </motion.span>

      <div className="relative grid grid-cols-1 items-center gap-10 pl-12 md:grid-cols-12 md:gap-12 md:pl-0 lg:gap-16">
        {/* Spine Milestone Node */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
          className="absolute top-8 left-[11px] z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#DFB7B7]/80 bg-[#4A262E] shadow-[0_0_0_5px_rgba(74,38,46,0.9)] md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
        >
          <span className="h-2 w-2 rotate-45 bg-[#F8F5F0]" />
        </motion.div>

        {/* Subtle horizontal connector tick on desktop */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 hidden h-px w-8 bg-gradient-to-r from-[#DFB7B7]/60 to-transparent md:block",
            isEven
              ? "left-1/2 translate-x-2.5"
              : "right-1/2 -translate-x-2.5 rotate-180"
          )}
        />

        {/* Layered Photographic Composition */}
        <div
          className={cn(
            "relative md:col-span-6",
            isEven ? "md:order-1 md:pr-6" : "md:order-2 md:pl-6"
          )}
        >
          {/* Decorative offset translucent archival mat behind photograph */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 hidden border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.045] transition-transform duration-700 sm:block",
              isEven
                ? "-translate-x-3 translate-y-3"
                : "translate-x-3 translate-y-3"
            )}
          />

          <ImageReveal
            delay={0.08}
            duration={1.0}
            direction="up"
            className="relative border border-[#F8F5F0]/18 bg-[#3B1E25] shadow-[0_22px_54px_-16px_rgba(16,6,9,0.5)]"
          >
            <Link
              href={`/chapters/${chapter.slug}`}
              className="group relative block aspect-[4/3] w-full overflow-hidden"
            >
              {chapter.cover_url ? (
                <ParallaxImage
                  src={chapter.cover_url}
                  alt={chapter.title}
                  strength={6}
                  imgClassName="transition-transform duration-1000 ease-out group-hover:scale-[1.06]"
                />
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B323B] via-[#46242C] to-[#33181E] p-8 text-center">
                  <div className="pointer-events-none absolute inset-4 border border-[#F8F5F0]/14" />
                  <span className="font-serif text-7xl font-light text-[#F8F5F0]/22 sm:text-8xl">
                    {chapterNum}
                  </span>
                  <span className="mt-3 text-[10px] font-medium tracking-[0.32em] text-[#DFB7B7]/85 uppercase">
                    {chapter.year || `Chapter ${chapterNum}`}
                  </span>
                </div>
              )}

              {/* Soft photographic gradient vignette */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#210F13]/65 via-transparent to-[#210F13]/15 opacity-75 transition-opacity duration-500 group-hover:opacity-50" />

              {/* Editorial corner year plate */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2.5 border border-[#F8F5F0]/30 bg-[#241115]/70 px-3.5 py-1.5 text-[10px] font-medium tracking-[0.26em] text-[#F8F5F0] uppercase backdrop-blur-sm">
                <span className="text-[#DFB7B7]">{chapterNum}</span>
                <span className="h-2.5 w-px bg-[#F8F5F0]/30" />
                <span>{chapter.year || `Year ${chapterNum}`}</span>
              </div>

              {/* Subtle hover cue */}
              <span className="absolute right-4 bottom-4 translate-y-2 text-[10px] tracking-[0.24em] text-[#F8F5F0] uppercase opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                Enter &rarr;
              </span>
            </Link>
          </ImageReveal>
        </div>

        {/* Choreographed Editorial Narrative */}
        <div
          className={cn(
            "md:col-span-6",
            isEven ? "md:order-2 md:pl-8" : "md:order-1 md:pr-8 md:text-right"
          )}
        >
          {/* Step 1: Eyebrow & Period marker */}
          <SectionReveal delay={0.04} y={14} duration={0.7}>
            <div
              className={cn(
                "flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-[#DFB7B7] uppercase",
                isEven ? "justify-start" : "md:justify-end"
              )}
            >
              <span>{chapter.subtitle || `Chapter ${chapterNum}`}</span>
              {chapter.year && (
                <>
                  <span className="h-px w-6 bg-[#DFB7B7]/60" />
                  <span className="text-[#E9E0D5]/80">{chapter.year}</span>
                </>
              )}
            </div>
          </SectionReveal>

          {/* Step 2: Masked Chapter Title */}
          <MaskedTextReveal delay={0.14} duration={0.9} className="mt-3">
            <h3 className="font-serif text-3xl font-light leading-[1.12] text-[#F8F5F0] sm:text-4xl lg:text-5xl">
              <Link
                href={`/chapters/${chapter.slug}`}
                className="transition-colors duration-300 hover:text-[#DFB7B7]"
              >
                {chapter.title}
              </Link>
            </h3>
          </MaskedTextReveal>

          {/* Step 3: Thin ornamental separator */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.75, delay: 0.22, ease: CINEMATIC_EASE }}
            className={cn(
              "my-5 h-px w-20 bg-gradient-to-r from-[#DFB7B7]/75 to-transparent",
              isEven
                ? "origin-left"
                : "origin-left md:ml-auto md:origin-right md:bg-gradient-to-l"
            )}
          />

          {/* Step 4: Description & Period Dates */}
          {chapter.description && (
            <SectionReveal delay={0.28} y={16} duration={0.8}>
              <p className="text-sm leading-[1.85] text-[#E9E0D5]/85 sm:text-base">
                {chapter.description}
              </p>
            </SectionReveal>
          )}

          {/* Step 5: Optional italic personal whisper */}
          {chapter.personal_note && (
            <SectionReveal delay={0.34} y={14} duration={0.8}>
              <p
                className={cn(
                  "mt-5 border-[#DFB7B7]/55 font-serif text-base italic leading-relaxed text-[#F8F5F0]/90",
                  isEven
                    ? "border-l-2 pl-4"
                    : "border-l-2 pl-4 md:border-r-2 md:border-l-0 md:pr-4 md:pl-0"
                )}
              >
                &ldquo;{chapter.personal_note}&rdquo;
              </p>
            </SectionReveal>
          )}

          {/* Metadata counters & date span */}
          <SectionReveal delay={0.38} y={12} duration={0.75}>
            <div
              className={cn(
                "mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] tracking-[0.14em] text-[#E9E0D5]/75 uppercase",
                isEven ? "" : "md:justify-end"
              )}
            >
              {(chapter.period_start || chapter.period_end) && (
                <span>
                  {chapter.period_start
                    ? formatShortDate(chapter.period_start)
                    : ""}
                  {chapter.period_start && chapter.period_end ? " — " : ""}
                  {chapter.period_end ? formatShortDate(chapter.period_end) : ""}
                </span>
              )}
              {(chapter.memory_count ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#DFB7B7]" />
                  {chapter.memory_count}{" "}
                  {chapter.memory_count === 1 ? "Memory" : "Memories"}
                </span>
              )}
              {(chapter.media_count ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Camera className="h-3.5 w-3.5 text-[#DFB7B7]" />
                  {chapter.media_count} Frames
                </span>
              )}
            </div>
          </SectionReveal>

          {/* Step 6: Open Chapter link */}
          <SectionReveal delay={0.44} y={10} duration={0.7}>
            <div className={cn("mt-7", isEven ? "" : "md:flex md:justify-end")}>
              <Link
                href={`/chapters/${chapter.slug}`}
                className="group inline-flex items-center gap-3 border-b border-[#DFB7B7]/55 pb-2 text-xs font-medium tracking-[0.26em] text-[#F8F5F0] uppercase transition-colors hover:border-[#F8F5F0]"
              >
                <span>Open Chapter {chapterNum}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </SectionReveal>
        </div>
      </div>

      {/* Ornamental separator between chapters */}
      {index < total - 1 && (
        <div
          aria-hidden="true"
          className="mt-16 flex items-center justify-center gap-4 opacity-70 sm:mt-24"
        >
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#DFB7B7]/60" />
          <span className="font-serif text-xs italic tracking-[0.2em] text-[#DFB7B7]">
            {chapterNum} &middot; {String(index + 2).padStart(2, "0")}
          </span>
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#DFB7B7]/60" />
        </div>
      )}
    </article>
  );
}

export function ScrollTimeline({
  chapters,
  showHeader = true,
  showRail = false,
}: {
  chapters: Chapter[];
  showHeader?: boolean;
  showRail?: boolean;
}) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 72%", "end 68%"],
  });

  const smoothScaleY = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  const prefersReduced = useReducedMotion();
  const heartTop = useTransform(smoothScaleY, (v) => `${Math.min(100, Math.max(0, v * 100))}%`);
  const heartOpacity = useTransform(smoothScaleY, [0, 0.02, 0.98, 1], [0.85, 1, 1, 0.9]);

  useEffect(() => {
    if (!showRail || chapters.length === 0) return;
    const nodes = document.querySelectorAll<HTMLElement>("[data-chapter-index]");
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-chapter-index"));
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [showRail, chapters.length]);

  if (chapters.length === 0) {
    return (
      <section
        id="journey"
        className="mx-auto max-w-4xl px-6 py-24 text-center"
      >
        <div className="border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.05] px-8 py-16">
          <p className="text-xs tracking-[0.28em] text-[#DFB7B7] uppercase">
            Our Journey
          </p>
          <h2 className="mt-3 font-serif text-4xl font-light text-[#F8F5F0] sm:text-5xl">
            Chapters Waiting to Be Told
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#E9E0D5]/80">
            No chapters have been published yet. Add your first chapter from the
            Admin Dashboard to begin the timeline.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="journey"
      className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24"
    >
      {showHeader && (
        <EditorialSectionHeading
          sectionNumber="I"
          eyebrow="Our Journey"
          title="Timeline of"
          italicAccent="Memories"
          subtitle="Every year became a chapter of its own. Scroll slowly through our seasons and step inside any chapter to relive the moments held within it."
          as="h2"
          className="mb-20 sm:mb-28"
        />
      )}

      {/* Subtle floating chapter progress rail on wide desktop screens */}
      {showRail && chapters.length > 1 && (
        <aside
          aria-label="Chapter progress"
          className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
        >
          {chapters.map((ch, idx) => {
            const num = String(ch.chapter_number || idx + 1).padStart(2, "0");
            const isActive = idx === activeIdx;
            return (
              <a
                key={ch.id}
                href={`#chapter-${ch.slug}`}
                className="group flex items-center gap-2.5 text-right"
              >
                <span
                  className={cn(
                    "text-[10px] tracking-[0.22em] uppercase transition-all duration-300",
                    isActive
                      ? "font-medium text-[#F8F5F0] opacity-100"
                      : "text-[#E9E0D5]/70 opacity-0 group-hover:opacity-90"
                  )}
                >
                  {ch.title}
                </span>
                <span
                  className={cn(
                    "font-serif text-xs transition-colors",
                    isActive ? "text-[#F8F5F0]" : "text-[#E9E0D5]/55"
                  )}
                >
                  {num}
                </span>
                <span
                  className={cn(
                    "h-px transition-all duration-300",
                    isActive
                      ? "w-7 bg-[#F8F5F0]"
                      : "w-3 bg-[#DFB7B7]/55 group-hover:w-5"
                  )}
                />
              </a>
            );
          })}
        </aside>
      )}

      {/* Scroll-driven vertical timeline container */}
      <div ref={timelineRef} className="relative">
        {/* Static hairline track */}
        <div
          className="absolute top-0 bottom-0 left-5 w-px bg-[#F8F5F0]/15 md:left-1/2 md:-translate-x-1/2"
          aria-hidden="true"
        />

        {/* Animated scroll-progress glowing spine */}
        <motion.div
          style={{ scaleY: smoothScaleY }}
          className="absolute top-0 bottom-0 left-[19.5px] w-[2px] origin-top bg-gradient-to-b from-[#DFB7B7] via-[#F8F5F0] to-[#DFB7B7] shadow-[0_0_14px_rgba(248,245,240,0.45)] md:left-1/2 md:-translate-x-1/2"
          aria-hidden="true"
        />

        {/* Elegant scroll-following heart emblem riding the glowing tip of the timeline */}
        <motion.div
          style={{ top: heartTop, opacity: heartOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute left-5 z-20 -translate-x-1/2 -translate-y-1/2 md:left-1/2"
        >
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : {
                    scale: [1, 1.1, 1],
                  }
            }
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#F8F5F0]/70 bg-[#4A262E] shadow-[0_0_22px_rgba(223,183,183,0.75),0_0_8px_rgba(248,245,240,0.55)]"
          >
            {/* Soft outer halo ring */}
            <span className="absolute -inset-1.5 rounded-full border border-[#DFB7B7]/35" />
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 text-[#F8F5F0] drop-shadow-[0_0_6px_rgba(248,245,240,0.7)]"
              fill="currentColor"
              stroke="#DFB7B7"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20.4c-.3 0-.6-.1-.8-.3C6.2 15.8 3 12.8 3 8.9 3 6.1 5.1 4 7.8 4c1.6 0 3.1.8 4.2 2.1C13.1 4.8 14.6 4 16.2 4 18.9 4 21 6.1 21 8.9c0 3.9-3.2 6.9-8.2 11.2-.2.2-.5.3-.8.3Z" />
            </svg>
          </motion.div>
        </motion.div>

        {/* Top & Bottom subtle spine finials */}
        <div
          aria-hidden="true"
          className="absolute -top-1 left-[16px] h-2 w-2 rotate-45 border border-[#DFB7B7]/70 bg-[#4A262E] md:left-1/2 md:-translate-x-1/2"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-1 left-[16px] h-2 w-2 rotate-45 border border-[#DFB7B7]/70 bg-[#4A262E] md:left-1/2 md:-translate-x-1/2"
        />

        <div className="space-y-12 sm:space-y-16">
          {chapters.map((chapter, index) => (
            <TimelineMilestone
              key={chapter.id}
              chapter={chapter}
              index={index}
              total={chapters.length}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
