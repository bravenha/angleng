"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Film,
  Grid2X2,
  LayoutGrid,
  Play,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Chapter, MediaItem, MemoryCategory } from "@/types/database";
import { cn, formatShortDate } from "@/lib/utils";
import { LightboxModal } from "./LightboxModal";

interface MemoryGalleryClientProps {
  media: MediaItem[];
  chapters: Pick<Chapter, "id" | "title" | "year" | "slug">[];
  categories: MemoryCategory[];
}

export function MemoryGalleryClient({
  media,
  chapters,
  categories,
}: MemoryGalleryClientProps) {
  const [layout, setLayout] = useState<"masonry" | "grid">("masonry");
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
      {/* Filter & Layout Toolbar */}
      <div className="rounded-2xl border border-[#542E36]/10 bg-[#FBF8F3] p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Media type pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] text-[#6E6562] uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C99B9B]" />
              Filter
            </span>
            {(
              [
                { value: "all", label: "All Moments" },
                { value: "image", label: "Photos", icon: Camera },
                { value: "video", label: "Videos", icon: Film },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setTypeFilter(tab.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                    active
                      ? "bg-[#542E36] text-[#F8F5F0]"
                      : "border border-[#542E36]/15 bg-white text-[#292626] hover:border-[#C99B9B]"
                  )}
                >
                  {"icon" in tab && <tab.icon className="h-3.5 w-3.5" />}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Selectors + Layout switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            {availableYears.length > 0 && (
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter by year"
                className="rounded-full border border-[#542E36]/15 bg-white px-3.5 py-1.5 text-xs text-[#292626] outline-none focus:border-[#542E36]"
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
                className="max-w-[180px] rounded-full border border-[#542E36]/15 bg-white px-3.5 py-1.5 text-xs text-[#292626] outline-none focus:border-[#542E36]"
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
                className="max-w-[180px] rounded-full border border-[#542E36]/15 bg-white px-3.5 py-1.5 text-xs text-[#292626] outline-none focus:border-[#542E36]"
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
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-[#542E36] hover:bg-[#E9E0D5]/70"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}

            <div className="ml-auto flex items-center rounded-full border border-[#542E36]/15 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setLayout("masonry")}
                className={cn(
                  "rounded-full p-1.5 transition",
                  layout === "masonry"
                    ? "bg-[#542E36] text-[#F8F5F0]"
                    : "text-[#6E6562] hover:text-[#292626]"
                )}
                title="Masonry Scrapbook"
                aria-label="Masonry layout"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLayout("grid")}
                className={cn(
                  "rounded-full p-1.5 transition",
                  layout === "grid"
                    ? "bg-[#542E36] text-[#F8F5F0]"
                    : "text-[#6E6562] hover:text-[#292626]"
                )}
                title="Editorial Grid"
                aria-label="Grid layout"
              >
                <Grid2X2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="mt-14 rounded-3xl border border-dashed border-[#542E36]/20 bg-[#FBF8F3] px-6 py-20 text-center">
          <Camera className="mx-auto h-8 w-8 text-[#C99B9B]" />
          <h3 className="mt-4 font-serif text-2xl text-[#292626]">
            {media.length === 0
              ? "Your Scrapbook Awaits Its First Memories"
              : "No Moments Match This Filter"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6E6562]">
            {media.length === 0
              ? "Upload photos and videos from the Admin Dashboard and they will appear here automatically."
              : "Try clearing one of your filters to explore all saved moments."}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-[#542E36] px-5 py-2 text-xs font-medium tracking-[0.2em] text-[#F8F5F0] uppercase"
            >
              Show All Moments
            </button>
          )}
        </div>
      ) : layout === "masonry" ? (
        <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {filtered.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.55 }}
              onClick={() => setActiveIndex(idx)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#542E36]/10 bg-[#E9E0D5]/45 text-left shadow-sm transition-all duration-500 hover:shadow-[0_18px_45px_rgba(84,46,54,0.14)]"
            >
              {item.media_type === "video" ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#292626]">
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
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/35">
                    <span className="flex h-13 w-13 items-center justify-center rounded-full border border-white/50 bg-[#542E36]/80 text-[#F8F5F0] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5" />
                    </span>
                  </div>
                  <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] tracking-wider text-white uppercase backdrop-blur-sm">
                    Video
                  </span>
                </div>
              ) : (
                <div className="relative w-full overflow-hidden bg-[#E9E0D5]">
                  {item.signed_url && (
                    <img
                      src={item.signed_url}
                      alt={item.caption || item.file_name}
                      loading="lazy"
                      className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                </div>
              )}

              {(item.caption || item.taken_at || item.location) && (
                <div className="bg-[#FBF8F3] px-4 py-3.5">
                  {item.caption && (
                    <p className="font-serif text-lg leading-snug text-[#292626]">
                      {item.caption}
                    </p>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6E6562]">
                    {item.taken_at && <span>{formatShortDate(item.taken_at)}</span>}
                    {item.location && <span>&middot; {item.location}</span>}
                  </div>
                </div>
              )}
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5 }}
              onClick={() => setActiveIndex(idx)}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#542E36]/10 bg-[#FBF8F3] text-left shadow-sm transition-all duration-500 hover:shadow-[0_18px_45px_rgba(84,46,54,0.14)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#292626]/10">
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
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-[#542E36]/80 text-white backdrop-blur-sm">
                        <Play className="ml-0.5 h-5 w-5" />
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

              <div className="flex-1 px-4 py-3.5">
                <p className="line-clamp-2 font-serif text-lg leading-snug text-[#292626]">
                  {item.caption || item.file_name}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#6E6562]">
                  {item.taken_at && <span>{formatShortDate(item.taken_at)}</span>}
                  {item.location && <span>&middot; {item.location}</span>}
                </div>
              </div>
            </motion.button>
          ))}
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
