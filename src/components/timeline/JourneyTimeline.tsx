"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, BookOpen, Camera } from "lucide-react";
import type { Chapter } from "@/types/database";
import { Reveal } from "@/components/animations/Reveal";

export function JourneyTimeline({ chapters }: { chapters: Chapter[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 70%"],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (chapters.length === 0) {
    return (
      <section id="journey" className="mx-auto max-w-5xl px-6 py-24 text-center">
        <p className="text-xs tracking-[0.28em] text-[#C99B9B] uppercase">
          Our Journey
        </p>
        <h2 className="mt-3 font-serif text-4xl text-[#292626] sm:text-5xl">
          Chapters Waiting to Be Told
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#6E6562]">
          No chapters have been published yet. Add your first chapter from the
          Admin Dashboard to begin the timeline.
        </p>
      </section>
    );
  }

  return (
    <section id="journey" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium tracking-[0.3em] text-[#542E36]/75 uppercase">
          Our Journey
        </p>
        <h2 className="mt-3 font-serif text-4xl font-light text-[#292626] sm:text-6xl">
          Timeline of Memories
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-[#6E6562] sm:text-base">
          Every year became a chapter of its own. Scroll through our seasons and
          step inside any chapter to relive the moments held within it.
        </p>
      </Reveal>

      {/* Scroll-driven vertical timeline */}
      <div ref={containerRef} className="relative mt-20 sm:mt-28">
        {/* Static track line */}
        <div
          className="absolute top-0 bottom-0 left-5 w-px bg-[#E9E0D5] md:left-1/2 md:-translate-x-1/2"
          aria-hidden="true"
        />
        {/* Animated progress spine */}
        <motion.div
          style={{ scaleY: lineScaleY }}
          className="absolute top-0 bottom-0 left-5 w-[2px] origin-top bg-gradient-to-b from-[#542E36] via-[#C99B9B] to-[#542E36] md:left-1/2 md:-translate-x-1/2"
          aria-hidden="true"
        />

        <div className="space-y-20 sm:space-y-28">
          {chapters.map((chapter, index) => {
            const isEven = index % 2 === 0;
            const chapterNum = String(chapter.chapter_number || index + 1).padStart(
              2,
              "0"
            );

            return (
              <div
                key={chapter.id}
                className="relative grid grid-cols-1 items-center gap-8 pl-14 md:grid-cols-2 md:gap-16 md:pl-0"
              >
                {/* Node dot on spine */}
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.5 }}
                  className="absolute top-6 left-[13px] z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#542E36] bg-[#F8F5F0] md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C99B9B]" />
                </motion.div>

                {/* Cover Visual */}
                <Reveal
                  delay={0.08}
                  className={isEven ? "md:order-1" : "md:order-2"}
                >
                  <Link
                    href={`/chapters/${chapter.slug}`}
                    className="group relative block overflow-hidden rounded-2xl border border-[#542E36]/10 bg-[#E9E0D5]/55 shadow-[0_18px_45px_rgba(41,38,38,0.06)] transition-all duration-500 hover:shadow-[0_24px_60px_rgba(84,46,54,0.14)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      {chapter.cover_url ? (
                        <img
                          src={chapter.cover_url}
                          alt={chapter.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E9E0D5] via-[#F2ECE3] to-[#DFC8C3]/50 p-8 text-center">
                          <span className="font-serif text-7xl font-light text-[#542E36]/20 sm:text-8xl">
                            {chapterNum}
                          </span>
                          <span className="mt-2 text-[11px] tracking-[0.26em] text-[#542E36]/55 uppercase">
                            {chapter.year || `Chapter ${chapterNum}`}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#292626]/35 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-40" />
                      <div className="absolute bottom-4 left-4 rounded-full bg-[#F8F5F0]/90 px-3.5 py-1 text-[11px] font-medium tracking-[0.2em] text-[#542E36] uppercase backdrop-blur-sm">
                        {chapter.year || `Chapter ${chapterNum}`}
                      </div>
                    </div>
                  </Link>
                </Reveal>

                {/* Editorial Story Copy */}
                <Reveal
                  delay={0.16}
                  className={
                    isEven
                      ? "md:order-2 md:pl-4"
                      : "md:order-1 md:pr-4 md:text-right"
                  }
                >
                  <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
                    {chapter.subtitle || `Chapter ${chapterNum}`}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-normal text-[#292626] sm:text-4xl lg:text-5xl">
                    {chapter.title}
                  </h3>
                  {chapter.description && (
                    <p className="mt-4 text-sm leading-relaxed text-[#6E6562] sm:text-base">
                      {chapter.description}
                    </p>
                  )}

                  <div
                    className={`mt-5 flex flex-wrap items-center gap-4 text-xs text-[#6E6562] ${
                      isEven ? "" : "md:justify-end"
                    }`}
                  >
                    {(chapter.memory_count ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-[#C99B9B]" />
                        {chapter.memory_count}{" "}
                        {chapter.memory_count === 1 ? "Memory" : "Memories"}
                      </span>
                    )}
                    {(chapter.media_count ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Camera className="h-3.5 w-3.5 text-[#C99B9B]" />
                        {chapter.media_count} Moments
                      </span>
                    )}
                  </div>

                  <div className={`mt-7 ${isEven ? "" : "md:flex md:justify-end"}`}>
                    <Link
                      href={`/chapters/${chapter.slug}`}
                      className="group inline-flex items-center gap-2.5 border-b border-[#542E36]/35 pb-1.5 text-xs font-medium tracking-[0.22em] text-[#542E36] uppercase transition hover:border-[#542E36]"
                    >
                      <span>Open Chapter</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
