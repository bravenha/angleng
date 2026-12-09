"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Feather, Play } from "lucide-react";
import type { Chapter, MediaItem, Memory, SiteConfig } from "@/types/database";
import { OpeningExperience } from "./OpeningExperience";
import { JourneyTimeline } from "@/components/timeline/JourneyTimeline";
import { OurNumbers } from "./OurNumbers";
import { FinalChapter } from "./FinalChapter";
import { Reveal } from "@/components/animations/Reveal";
import { SharedStoryBackground } from "@/components/layout/SharedStoryBackground";
import { LightboxModal } from "@/components/gallery/LightboxModal";
import { useMusicPlayer } from "@/components/player/MusicPlayer";
import { formatDate } from "@/lib/utils";

const STORY_OPENED_KEY = "angleng_story_opened";

interface HomeStoryExperienceProps {
  config: SiteConfig;
  chapters: Chapter[];
  featuredMedia: MediaItem[];
  specialMemories: Memory[];
  counts: {
    chaptersCount: number;
    memoriesCount: number;
    photosCount: number;
    videosCount: number;
  };
  forceOpening?: boolean;
}

export function HomeStoryExperience({
  config,
  chapters,
  featuredMedia,
  specialMemories,
  counts,
  forceOpening = false,
}: HomeStoryExperienceProps) {
  const [storyOpened, setStoryOpened] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const { tryStartAfterInteraction } = useMusicPlayer();

  useEffect(() => {
    if (forceOpening) {
      sessionStorage.removeItem(STORY_OPENED_KEY);
      setStoryOpened(false);
    } else if (sessionStorage.getItem(STORY_OPENED_KEY) === "1") {
      setStoryOpened(true);
    }
    setHydrated(true);
  }, [forceOpening]);

  const handleOpenStory = () => {
    sessionStorage.setItem(STORY_OPENED_KEY, "1");
    setStoryOpened(true);
    tryStartAfterInteraction();
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleBackToBeginning = () => {
    sessionStorage.removeItem(STORY_OPENED_KEY);
    setStoryOpened(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence mode="wait">
      {!storyOpened ? (
        <OpeningExperience
          key="opening"
          config={config}
          onOpenStory={handleOpenStory}
        />
      ) : (
        <motion.div
          key="story-main"
          initial={hydrated ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <SharedStoryBackground variant="story">
            {/* Editorial Story Hero */}
            <section className="relative flex min-h-[78vh] flex-col items-center justify-center px-6 pt-32 pb-20 text-center">
              <Reveal>
                <p className="text-[11px] font-medium tracking-[0.34em] text-[#DFB7B7] uppercase">
                  {config.general.site_title} &middot;{" "}
                  {config.general.duration_label}
                </p>
                <h1 className="mx-auto mt-5 max-w-4xl font-serif text-5xl font-light leading-[1.08] text-[#F8F5F0] sm:text-7xl md:text-8xl">
                  {config.general.partner_one}{" "}
                  <span className="italic text-[#DFB7B7]">&amp;</span>{" "}
                  {config.general.partner_two}
                </h1>
                <p className="mx-auto mt-6 max-w-xl font-serif text-xl italic text-[#E9E0D5]/90 sm:text-2xl">
                  {config.general.tagline}
                </p>
                <div className="mx-auto my-9 h-px max-w-xs bg-gradient-to-r from-transparent via-[#DFB7B7]/55 to-transparent" />
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <a
                    href="#journey"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F8F5F0] px-7 py-3.5 text-xs font-medium tracking-[0.22em] text-[#3D1F26] uppercase shadow-lg transition hover:bg-[#E9E0D5]"
                  >
                    Explore Our Journey
                  </a>
                  <Link
                    href="/letter"
                    className="inline-flex items-center gap-2 rounded-full border border-[#F8F5F0]/35 bg-[#F8F5F0]/10 px-7 py-3.5 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase backdrop-blur-sm transition hover:border-[#F8F5F0] hover:bg-[#F8F5F0]/20"
                  >
                    <Feather className="h-3.5 w-3.5 text-[#DFB7B7]" />
                    Read The Letter
                  </Link>
                </div>
              </Reveal>
            </section>

            {/* Our Journey Timeline */}
            <JourneyTimeline chapters={chapters} />

            {/* Our Numbers */}
            <OurNumbers config={config} counts={counts} />

            {/* Curated Memory Gallery Preview */}
            <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
              <Reveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.3em] text-[#DFB7B7] uppercase">
                    Memory Gallery
                  </p>
                  <h2 className="mt-2 font-serif text-4xl font-light text-[#F8F5F0] sm:text-5xl">
                    Our Little Moments
                  </h2>
                </div>
                <Link
                  href="/gallery"
                  className="group inline-flex items-center gap-2 border-b border-[#DFB7B7]/50 pb-1 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
                >
                  <span>View Full Scrapbook</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform group-hover:translate-x-1" />
                </Link>
              </Reveal>

              {featuredMedia.length === 0 ? (
                <Reveal className="mt-12 rounded-2xl border border-[#F8F5F0]/14 bg-[#F8F5F0]/[0.05] px-6 py-16 text-center backdrop-blur-sm">
                  <p className="font-serif text-2xl text-[#F8F5F0]">
                    Photos &amp; Videos Live Here
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#E9E0D5]/75">
                    Once uploaded through the Admin Dashboard, your favorite
                    photos and videos will flow automatically into this digital
                    scrapbook.
                  </p>
                </Reveal>
              ) : (
                <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredMedia.map((item, idx) => (
                    <Reveal key={item.id} delay={idx * 0.06}>
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="group relative block w-full overflow-hidden border border-[#F8F5F0]/14 bg-[#3B1E25]/65 text-left shadow-lg transition-all duration-500 hover:border-[#DFB7B7]/45"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden">
                          {item.media_type === "video" ? (
                            <>
                              {item.thumbnail_url ? (
                                <img
                                  src={item.thumbnail_url}
                                  alt={item.caption || item.file_name}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                              ) : item.signed_url ? (
                                <video
                                  src={item.signed_url}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                              <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F8F5F0]/50 bg-[#542E36]/85 text-white">
                                  <Play className="ml-0.5 h-4 w-4" />
                                </span>
                              </div>
                            </>
                          ) : (
                            item.signed_url && (
                              <img
                                src={item.signed_url}
                                alt={item.caption || item.file_name}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            )
                          )}
                        </div>
                        {item.caption && (
                          <div className="border-t border-[#F8F5F0]/10 bg-[#3B1E25]/80 px-4 py-3">
                            <p className="truncate font-serif text-lg text-[#F8F5F0]">
                              {item.caption}
                            </p>
                          </div>
                        )}
                      </button>
                    </Reveal>
                  ))}
                </div>
              )}
            </section>

            {/* Special Moments Preview */}
            <section className="border-y border-[#F8F5F0]/12 bg-[#3A1D24]/60 py-24 sm:py-32">
              <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <Reveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.3em] text-[#DFB7B7] uppercase">
                      Special Moments
                    </p>
                    <h2 className="mt-2 font-serif text-4xl font-light text-[#F8F5F0] sm:text-5xl">
                      The Moments We Will Never Forget
                    </h2>
                  </div>
                  <Link
                    href="/memories"
                    className="group inline-flex items-center gap-2 border-b border-[#DFB7B7]/50 pb-1 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
                  >
                    <span>All Special Moments</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform group-hover:translate-x-1" />
                  </Link>
                </Reveal>

                {specialMemories.length === 0 ? (
                  <Reveal className="mt-12 rounded-2xl border border-[#F8F5F0]/14 bg-[#F8F5F0]/[0.05] px-6 py-16 text-center">
                    <p className="font-serif text-2xl text-[#F8F5F0]">
                      First Dates, First Trips, &amp; Celebrations
                    </p>
                    <p className="mx-auto mt-2 max-w-md text-sm text-[#E9E0D5]/75">
                      Highlight milestone memories in the Admin Dashboard to
                      showcase them here.
                    </p>
                  </Reveal>
                ) : (
                  <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
                    {specialMemories.map((memory, idx) => (
                      <Reveal key={memory.id} delay={idx * 0.08}>
                        <Link
                          href={`/memories/${memory.slug}`}
                          className="group flex h-full flex-col overflow-hidden border border-[#F8F5F0]/14 bg-[#F8F5F0]/[0.05] shadow-lg transition-all duration-500 hover:-translate-y-1 hover:border-[#DFB7B7]/45 hover:bg-[#F8F5F0]/[0.08]"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#2E151B]">
                            {memory.cover_url ? (
                              <img
                                src={memory.cover_url}
                                alt={memory.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#4D2931] to-[#34181F] font-serif text-2xl italic text-[#DFB7B7]/65">
                                {memory.category || "Moment"}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col p-6">
                            <p className="text-[10px] font-medium tracking-[0.22em] text-[#DFB7B7] uppercase">
                              {memory.category || "Milestone"}
                              {memory.memory_date
                                ? ` · ${formatDate(memory.memory_date)}`
                                : ""}
                            </p>
                            <h3 className="mt-2 font-serif text-2xl text-[#F8F5F0] group-hover:text-[#E9E0D5]">
                              {memory.title}
                            </h3>
                            {memory.description && (
                              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#E9E0D5]/75">
                                {memory.description}
                              </p>
                            )}
                          </div>
                        </Link>
                      </Reveal>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Love Letter Invitation (Warm Cream Stationery Accent on Deep Burgundy Velvet) */}
            <section className="mx-auto max-w-4xl px-6 py-24 text-center sm:py-32">
              <Reveal className="paper-surface relative border border-[#E9E0D5]/40 px-8 py-16 text-[#292626] shadow-[0_24px_70px_rgba(20,8,11,0.38)] sm:px-14">
                <div className="pointer-events-none absolute inset-3 border border-[#C99B9B]/35" />
                <Feather className="relative mx-auto h-7 w-7 text-[#542E36]" />
                <p className="relative mt-4 text-[11px] font-medium tracking-[0.3em] text-[#542E36]/75 uppercase">
                  A Letter For You
                </p>
                <h2 className="relative mt-3 font-serif text-4xl font-light text-[#292626] sm:text-5xl">
                  Words Kept Inside an Envelope
                </h2>
                <p className="relative mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#6E6562] sm:text-base">
                  Some things deserve to be written down slowly and kept
                  forever. Open the seal whenever you want to read what these
                  four years mean to me.
                </p>
                <Link
                  href="/letter"
                  className="relative mt-8 inline-flex items-center gap-2.5 rounded-full bg-[#542E36] px-8 py-3.5 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase transition hover:bg-[#3D1F26]"
                >
                  <span>Open The Letter</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Reveal>
            </section>

            {/* Final Chapter */}
            <FinalChapter
              config={config}
              onBackToBeginning={handleBackToBeginning}
            />
          </SharedStoryBackground>

          <LightboxModal
            items={featuredMedia}
            activeIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onChangeIndex={setLightboxIndex}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
