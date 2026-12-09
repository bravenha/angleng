"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Film,
  Grid2X2,
  LayoutGrid,
  MapPin,
  Play,
  X,
} from "lucide-react";
import type { Chapter, MediaItem, MemoryCategory } from "@/types/database";
import { cn, formatShortDate } from "@/lib/utils";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { ParallaxImage } from "@/components/animations/ParallaxImage";
import { CINEMATIC_EASE } from "@/components/animations/SectionReveal";
import { LightboxModal } from "./LightboxModal";

interface MemoryGalleryClientProps {
  media: MediaItem[];
  chapters: Pick<Chapter, "id" | "title" | "year" | "slug">[];
  categories: MemoryCategory[];
}

interface EditorialSlot {
  wrapperClass: string;
  aspectClass: string;
  useParallax: boolean;
  matOffset: string;
}

const EDITORIAL_SLOTS: EditorialSlot[] = [
  {
    wrapperClass: "md:col-span-7",
    aspectClass: "aspect-[16/10]",
    useParallax: true,
    matOffset: "-translate-x-2.5 translate-y-2.5",
  },
  {
    wrapperClass: "md:col-span-5 md:mt-14",
    aspectClass: "aspect-[4/5]",
    useParallax: false,
    matOffset: "translate-x-2.5 translate-y-2.5",
  },
  {
    wrapperClass: "md:col-span-4",
    aspectClass: "aspect-[3/4]",
    useParallax: false,
    matOffset: "-translate-x-2 translate-y-2",
  },
  {
    wrapperClass: "md:col-span-4 md:mt-10",
    aspectClass: "aspect-square",
    useParallax: true,
    matOffset: "translate-x-2 translate-y-2",
  },
  {
    wrapperClass: "md:col-span-4 md:mt-3",
    aspectClass: "aspect-[3/4]",
    useParallax: false,
    matOffset: "-translate-x-2 translate-y-2",
  },
  {
    wrapperClass: "md:col-span-10 md:col-start-2 md:my-4",
    aspectClass: "aspect-[16/9]",
    useParallax: true,
    matOffset: "translate-x-3 translate-y-3",
  },
];

export function MemoryGalleryClient({
  media,
  chapters,
  categories,
}: MemoryGalleryClientProps) {
  const [layout, setLayout] = useState<"editorial" | "masonry">("editorial");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "video">("all");
  const [chapterFilter, setChapterFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    for (const item of media) {
      if (item.taken_at) {
        const y = item.taken_at.slice(0, 4);
        if (/^\d{4}$/.test(y)) years.add(y);
      }
      if (item.chapter?.year) {
        const matches = item.chapter.year.match(/\d{4}/g);
        if (matches) matches.forEach((m) => years.add(m));
      }
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [media]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(categories.map((c) => c.name));
    for (const item of media) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  }, [categories, media]);

  const filtered = useMemo(() => {
    return media.filter((item) => {
      if (typeFilter !== "all" && item.media_type !== typeFilter) return false;
      if (chapterFilter !== "all" && item.chapter_id !== chapterFilter)
        return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter)
        return false;
      if (yearFilter !== "all") {
        const inTakenAt = item.taken_at?.startsWith(yearFilter);
        const inChapterYear = item.chapter?.year?.includes(yearFilter);
        if (!inTakenAt && !inChapterYear) return false;
      }
      return true;
    });
  }, [media, typeFilter, chapterFilter, categoryFilter, yearFilter]);

  const hasActiveFilter =
    typeFilter !== "all" ||
    chapterFilter !== "all" ||
    yearFilter !== "all" ||
    categoryFilter !== "all";

  const resetFilters = () => {
    setTypeFilter("all");
    setChapterFilter("all");
    setYearFilter("all");
    setCategoryFilter("all");
  };

  return (
    <div>
      {/* Minimalist Architectural Editorial Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25, ease: CINEMATIC_EASE }}
        className="border-y border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.045] px-4 py-4 backdrop-blur-sm sm:px-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Underline Media Type Tabs */}
          <div className="flex flex-wrap items-center gap-6">
            {(
              [
                { value: "all", label: "All Frames" },
                { value: "image", label: "Photographs", icon: Camera },
                { value: "video", label: "Motion Films", icon: Film },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setTypeFilter(tab.value)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 pb-1.5 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors",
                    active
                      ? "text-[#F8F5F0]"
                      : "text-[#E9E0D5]/70 hover:text-[#F8F5F0]"
                  )}
                >
                  {"icon" in tab && (
                    <tab.icon className="h-3.5 w-3.5 text-[#DFB7B7]" />
                  )}
                  <span>{tab.label}</span>
                  {active && (
                    <motion.span
                      layoutId="gallery-type-indicator"
                      className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#DFB7B7]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Dropdown filters + Editorial / Masonry toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            {availableYears.length > 0 && (
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter by year"
                className="border border-[#F8F5F0]/20 bg-[#3B1E25] px-3 py-1.5 text-[11px] tracking-[0.14em] text-[#F8F5F0] uppercase outline-none transition focus:border-[#DFB7B7]"
              >
                <option value="all">All Years</option>
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            )}

            {chapters.length > 0 && (
              <select
                value={chapterFilter}
                onChange={(e) => setChapterFilter(e.target.value)}
                aria-label="Filter by chapter"
                className="max-w-[185px] border border-[#F8F5F0]/20 bg-[#3B1E25] px-3 py-1.5 text-[11px] tracking-[0.12em] text-[#F8F5F0] uppercase outline-none transition focus:border-[#DFB7B7]"
              >
                <option value="all">All Chapters</option>
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.title}
                  </option>
                ))}
              </select>
            )}

            {availableCategories.length > 0 && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="max-w-[185px] border border-[#F8F5F0]/20 bg-[#3B1E25] px-3 py-1.5 text-[11px] tracking-[0.12em] text-[#F8F5F0] uppercase outline-none transition focus:border-[#DFB7B7]"
              >
                <option value="all">All Categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] tracking-[0.16em] text-[#DFB7B7] uppercase transition hover:text-[#F8F5F0]"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}

            <div className="ml-auto flex items-center border border-[#F8F5F0]/20 bg-[#3B1E25]">
              <button
                type="button"
                onClick={() => setLayout("editorial")}
                className={cn(
                  "p-2 transition",
                  layout === "editorial"
                    ? "bg-[#F8F5F0] text-[#3D1F26]"
                    : "text-[#E9E0D5]/75 hover:text-[#F8F5F0]"
                )}
                title="Asymmetric Editorial Portfolio"
                aria-label="Editorial layout"
              >
                <Grid2X2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLayout("masonry")}
                className={cn(
                  "p-2 transition",
                  layout === "masonry"
                    ? "bg-[#F8F5F0] text-[#3D1F26]"
                    : "text-[#E9E0D5]/75 hover:text-[#F8F5F0]"
                )}
                title="Masonry Scrapbook"
                aria-label="Masonry layout"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Subtle Archive Index Readout */}
      {filtered.length > 0 && (
        <div className="mt-6 flex items-center justify-between text-[11px] tracking-[0.22em] text-[#E9E0D5]/70 uppercase">
          <span>
            Showing {filtered.length}{" "}
            {filtered.length === 1 ? "Frame" : "Frames"}
          </span>
          <span className="hidden sm:inline">
            Select any frame to view fullscreen
          </span>
        </div>
      )}

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="relative mt-14 border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.045] px-8 py-24 text-center backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-3 border border-[#DFB7B7]/25" />
          <Camera className="relative mx-auto h-7 w-7 text-[#DFB7B7]" />
          <h3 className="relative mt-5 font-serif text-3xl font-light text-[#F8F5F0]">
            {media.length === 0
              ? "The Archive Awaits Its First Frames"
              : "No Frames Match This Selection"}
          </h3>
          <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#E9E0D5]/80">
            {media.length === 0
              ? "Upload photographs and videos in the Admin Dashboard and they will compose themselves into this editorial album automatically."
              : "Clear one of your active filters to return to the complete collection."}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="relative mt-7 border-b border-[#DFB7B7] pb-1 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase transition hover:opacity-80"
            >
              Show Complete Archive
            </button>
          )}
        </div>
      ) : layout === "editorial" ? (
        /* Asymmetric Editorial Portfolio Grid */
        <div className="mt-10 grid grid-cols-1 items-start gap-x-8 gap-y-14 md:grid-cols-12 md:gap-y-20">
          {filtered.map((item, idx) => {
            const slot = EDITORIAL_SLOTS[idx % EDITORIAL_SLOTS.length];
            const frameNum = String(idx + 1).padStart(2, "0");
            const staggerDelay = (idx % 3) * 0.08;

            return (
              <figure
                key={item.id}
                className={cn("group relative", slot.wrapperClass)}
              >
                {/* Offset translucent archival mat behind frame */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 hidden border border-[#F8F5F0]/14 bg-[#F8F5F0]/[0.04] transition-transform duration-700 sm:block",
                    slot.matOffset
                  )}
                />

                <ImageReveal
                  delay={staggerDelay}
                  duration={0.95}
                  className="relative border border-[#F8F5F0]/18 bg-[#3B1E25] shadow-[0_22px_54px_-16px_rgba(16,6,9,0.52)]"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="relative block w-full cursor-pointer text-left focus:outline-none"
                  >
                    <div
                      className={cn(
                        "relative w-full overflow-hidden bg-[#2B1419]",
                        slot.aspectClass
                      )}
                    >
                      {item.media_type === "video" ? (
                        <>
                          {item.thumbnail_url ? (
                            <img
                              src={item.thumbnail_url}
                              alt={item.caption || item.file_name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                            />
                          ) : item.signed_url ? (
                            <video
                              src={item.signed_url}
                              muted
                              playsInline
                              preload="metadata"
                              className="h-full w-full object-cover opacity-90"
                            />
                          ) : null}
                          <div className="absolute inset-0 flex items-center justify-center bg-[#241216]/25 transition-colors duration-500 group-hover:bg-[#241216]/40">
                            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#F8F5F0]/55 bg-[#542E36]/80 text-[#F8F5F0] backdrop-blur-sm transition-transform duration-500 group-hover:scale-110">
                              <Play className="ml-0.5 h-5 w-5" />
                            </span>
                          </div>
                          <span className="absolute top-3.5 right-3.5 border border-[#F8F5F0]/30 bg-[#292626]/65 px-2.5 py-1 text-[9px] tracking-[0.24em] text-[#F8F5F0] uppercase backdrop-blur-sm">
                            Film
                          </span>
                        </>
                      ) : item.signed_url ? (
                        slot.useParallax ? (
                          <ParallaxImage
                            src={item.signed_url}
                            alt={item.caption || item.file_name}
                            strength={5}
                            imgClassName="transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                          />
                        ) : (
                          <img
                            src={item.signed_url}
                            alt={item.caption || item.file_name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                          />
                        )
                      ) : null}

                      {/* Smooth editorial hover overlay revealing caption & date */}
                      <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#210F13]/85 via-[#210F13]/20 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                        <span className="text-[10px] tracking-[0.28em] text-[#DFB7B7] uppercase">
                          No. {frameNum}
                          {item.taken_at
                            ? ` · ${formatShortDate(item.taken_at)}`
                            : ""}
                        </span>
                        {item.caption && (
                          <p className="mt-1.5 font-serif text-xl font-light text-[#F8F5F0] sm:text-2xl">
                            {item.caption}
                          </p>
                        )}
                        {item.location && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#E9E0D5]/85">
                            <MapPin className="h-3 w-3 text-[#DFB7B7]" />
                            {item.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </ImageReveal>

                {/* Quiet editorial print caption strip underneath */}
                <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 border-b border-[#F8F5F0]/14 pb-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-serif text-lg text-[#F8F5F0] sm:text-xl">
                      {item.caption || item.chapter?.title || `Frame ${frameNum}`}
                    </p>
                    {(item.location || item.category) && (
                      <p className="mt-0.5 truncate text-[11px] text-[#E9E0D5]/70">
                        {[item.location, item.category]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block font-serif text-xs italic text-[#DFB7B7]">
                      {frameNum}
                    </span>
                    {item.taken_at && (
                      <span className="block text-[10px] tracking-[0.14em] text-[#E9E0D5]/65 uppercase">
                        {formatShortDate(item.taken_at)}
                      </span>
                    )}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        /* Classic Staggered Archival Masonry Album */
        <div className="mt-10 columns-1 gap-7 space-y-7 sm:columns-2 lg:columns-3">
          {filtered.map((item, idx) => {
            const frameNum = String(idx + 1).padStart(2, "0");
            return (
              <figure key={item.id} className="group break-inside-avoid">
                <ImageReveal
                  delay={(idx % 3) * 0.07}
                  duration={0.85}
                  className="border border-[#F8F5F0]/18 bg-[#3B1E25] shadow-[0_20px_48px_-16px_rgba(16,6,9,0.5)]"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="relative block w-full cursor-pointer text-left"
                  >
                    {item.media_type === "video" ? (
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#241115]">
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
                            className="h-full w-full object-cover opacity-85"
                          />
                        ) : null}
                        <div className="absolute inset-0 flex items-center justify-center bg-[#241216]/25 transition group-hover:bg-[#241216]/40">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-[#542E36]/80 text-[#F8F5F0] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                            <Play className="ml-0.5 h-5 w-5" />
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="relative w-full overflow-hidden bg-[#2B1419]">
                        {item.signed_url && (
                          <img
                            src={item.signed_url}
                            alt={item.caption || item.file_name}
                            loading="lazy"
                            className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        )}
                      </div>
                    )}

                    {/* Subtle bottom hover veil */}
                    <div className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-[#241115]/80 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                      <span className="text-[10px] tracking-[0.24em] text-[#E9E0D5] uppercase">
                        View Frame {frameNum} &rarr;
                      </span>
                    </div>
                  </button>
                </ImageReveal>

                {(item.caption || item.taken_at || item.location) && (
                  <figcaption className="mt-2.5 flex items-baseline justify-between gap-3 px-0.5">
                    <p className="font-serif text-base leading-snug text-[#F8F5F0]">
                      {item.caption || item.location}
                    </p>
                    {item.taken_at && (
                      <span className="shrink-0 text-[10px] tracking-[0.14em] text-[#E9E0D5]/65 uppercase">
                        {formatShortDate(item.taken_at)}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      )}

      <LightboxModal
        items={filtered}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </div>
  );
}
