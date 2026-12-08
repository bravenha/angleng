"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, ArrowRight, Bookmark, Play } from "lucide-react";
import type { Memory, MemoryCategory } from "@/types/database";
import { cn, formatDate } from "@/lib/utils";
import { Reveal } from "@/components/animations/Reveal";

export function SpecialMomentsClient({
  memories,
  categories,
}: {
  memories: Memory[];
  categories: MemoryCategory[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categoryTabs = useMemo(() => {
    const names = new Set<string>(categories.map((c) => c.name));
    memories.forEach((m) => {
      if (m.category) names.add(m.category);
    });
    return Array.from(names);
  }, [categories, memories]);

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return memories;
    return memories.filter((m) => m.category === selectedCategory);
  }, [memories, selectedCategory]);

  return (
    <div>
      {/* Category pills */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "rounded-full px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase transition",
            selectedCategory === "all"
              ? "bg-[#542E36] text-[#F8F5F0]"
              : "border border-[#542E36]/15 bg-[#FBF8F3] text-[#292626] hover:border-[#C99B9B]"
          )}
        >
          All Moments
        </button>
        {categoryTabs.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition",
              selectedCategory === cat
                ? "bg-[#542E36] text-[#F8F5F0]"
                : "border border-[#542E36]/15 bg-[#FBF8F3] text-[#292626] hover:border-[#C99B9B]"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-14 rounded-3xl border border-dashed border-[#542E36]/20 bg-[#FBF8F3] px-6 py-20 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-[#C99B9B]" />
          <h3 className="mt-4 font-serif text-3xl text-[#292626]">
            Unforgettable Moments Coming Soon
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6E6562]">
            {memories.length === 0
              ? "Create your first special moment in the Admin Dashboard to feature it here."
              : "No memories have been assigned to this category yet."}
          </p>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {filtered.map((memory, idx) => (
            <Reveal key={memory.id} delay={idx * 0.06}>
              <Link
                href={`/memories/${memory.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#542E36]/10 bg-[#FBF8F3] shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_55px_rgba(84,46,54,0.12)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9E0D5]">
                  {memory.cover_url ? (
                    memory.cover_media_type === "video" ? (
                      <div className="relative h-full w-full bg-[#292626]">
                        <video
                          src={memory.cover_url}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#542E36]/85 text-white">
                            <Play className="ml-0.5 h-5 w-5" />
                          </span>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={memory.cover_url}
                        alt={memory.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E9E0D5] to-[#DFC8C3]/55">
                      <span className="font-serif text-3xl italic text-[#542E36]/40">
                        {memory.category || "Special Moment"}
                      </span>
                    </div>
                  )}

                  {memory.category && (
                    <span className="absolute top-4 left-4 rounded-full bg-[#F8F5F0]/90 px-3.5 py-1 text-[10px] font-medium tracking-[0.2em] text-[#542E36] uppercase backdrop-blur-sm">
                      {memory.category}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E6562]">
                    {memory.memory_date && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#C99B9B]" />
                        {formatDate(memory.memory_date)}
                      </span>
                    )}
                    {memory.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#C99B9B]" />
                        {memory.location}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-normal text-[#292626] transition group-hover:text-[#542E36] sm:text-3xl">
                    {memory.title}
                  </h3>

                  {memory.description && (
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#6E6562]">
                      {memory.description}
                    </p>
                  )}

                  <div className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-[#542E36] uppercase">
                    <span>Read Story</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
