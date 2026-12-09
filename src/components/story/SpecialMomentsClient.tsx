"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bookmark, Calendar, MapPin, Play } from "lucide-react";
import type { MediaItem, Memory, MemoryCategory } from "@/types/database";
import { cn, formatDate } from "@/lib/utils";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { ParallaxImage } from "@/components/animations/ParallaxImage";
import {
  CINEMATIC_EASE,
  MaskedTextReveal,
  SectionReveal,
} from "@/components/animations/SectionReveal";

function parseDateParts(dateStr: string | null | undefined) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: new Intl.DateTimeFormat("en-US", { month: "long" }).format(d),
    shortMonth: new Intl.DateTimeFormat("en-US", { month: "short" }).format(d),
    year: String(d.getFullYear()),
  };
}

function getSupportingMedia(memory: Memory): MediaItem[] {
  const list = memory.media ?? [];
  if (list.length <= 1) return [];
  const filtered = memory.cover_media_id
    ? list.filter((m) => m.id !== memory.cover_media_id)
    : list.slice(1);
  return filtered.slice(0, 3);
}

function SceneMediaVisual({
  memory,
  aspectClass,
  parallaxStrength = 6,
}: {
  memory: Memory;
  aspectClass: string;
  parallaxStrength?: number;
}) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-[#2E151B]",
        aspectClass
      )}
    >
      {memory.cover_url ? (
        memory.cover_media_type === "video" ? (
          <div className="relative h-full w-full bg-[#241115]">
            <video
              src={memory.cover_url}
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover opacity-90 transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/25">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#F8F5F0]/50 bg-[#542E36]/80 text-[#F8F5F0] backdrop-blur-sm transition-transform duration-500 group-hover:scale-110">
                <Play className="ml-0.5 h-5 w-5" />
              </span>
            </div>
          </div>
        ) : (
          <ParallaxImage
            src={memory.cover_url}
            alt={memory.title}
            strength={parallaxStrength}
            imgClassName="transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
          />
        )
      ) : (
        <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#5B323B] via-[#45232B] to-[#32171D] p-8 text-center">
          <div className="pointer-events-none absolute inset-4 border border-[#F8F5F0]/14" />
          <span className="font-serif text-3xl italic text-[#DFB7B7]/75 sm:text-4xl">
            {memory.category || "Special Moment"}
          </span>
        </div>
      )}
    </div>
  );
}

function SupportingStrip({ items }: { items: MediaItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
      {items.map((item, idx) => {
        const preview = item.thumbnail_url || item.signed_url;
        return (
          <ImageReveal
            key={item.id}
            delay={0.14 + idx * 0.1}
            duration={0.85}
            className="border border-[#F8F5F0]/18 bg-[#3B1E25] shadow-md"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              {preview ? (
                <img
                  src={preview}
                  alt={item.caption || item.file_name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              ) : (
                <div className="h-full w-full bg-[#3B1E25]" />
              )}
              {item.media_type === "video" && (
                <span className="absolute right-2 bottom-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#542E36]/85 text-white">
                  <Play className="ml-0.5 h-3 w-3" />
                </span>
              )}
            </div>
          </ImageReveal>
        );
      })}
    </div>
  );
}

/**
 * Scene Variant A: Full-Width Widescreen Cinema Feature
 */
function FeaturedCinemaScene({
  memory,
  sceneNum,
}: {
  memory: Memory;
  sceneNum: string;
}) {
  const dateParts = parseDateParts(memory.memory_date);
  const supporting = getSupportingMedia(memory);

  return (
    <article className="relative">
      <Link
        href={`/memories/${memory.slug}`}
        className="group relative block overflow-hidden border border-[#F8F5F0]/18 bg-[#2B1419] shadow-[0_26px_64px_-18px_rgba(16,6,9,0.58)]"
      >
        <ImageReveal duration={1.1} className="relative">
          <SceneMediaVisual
            memory={memory}
            aspectClass="aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/9]"
            parallaxStrength={7}
          />
        </ImageReveal>

        {/* Soft cinematic gradient veil */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#210F13]/92 via-[#2B1419]/35 to-[#210F13]/20" />
        <div className="pointer-events-none absolute inset-3 border border-[#F8F5F0]/16 sm:inset-5" />

        {/* Top-left editorial scene & oversized date watermark */}
        <div className="absolute top-6 left-6 z-10 sm:top-9 sm:left-9">
          <p className="text-[10px] font-medium tracking-[0.32em] text-[#DFB7B7] uppercase">
            Scene {sceneNum}
            {memory.category ? ` · ${memory.category}` : ""}
          </p>
          {dateParts && (
            <p className="mt-1 font-serif text-4xl font-light tracking-tight text-[#F8F5F0]/35 sm:text-6xl">
              {dateParts.year}
            </p>
          )}
        </div>

        {/* Bottom cinematic narrative stage */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-10 lg:p-12">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-4 text-[11px] tracking-[0.18em] text-[#E9E0D5]/85 uppercase">
              {memory.memory_date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#DFB7B7]" />
                  {formatDate(memory.memory_date)}
                </span>
              )}
              {memory.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#DFB7B7]" />
                  {memory.location}
                </span>
              )}
            </div>

            <MaskedTextReveal delay={0.12} duration={0.95} className="mt-3">
              <h2 className="font-serif text-3xl font-light leading-[1.1] text-[#F8F5F0] sm:text-5xl lg:text-6xl">
                {memory.title}
              </h2>
            </MaskedTextReveal>

            {memory.description && (
              <SectionReveal delay={0.24} y={14} duration={0.8}>
                <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-[#E9E0D5]/85 sm:text-base">
                  {memory.description}
                </p>
              </SectionReveal>
            )}

            <SectionReveal delay={0.32} y={10} duration={0.7}>
              <span className="mt-6 inline-flex items-center gap-3 border-b border-[#DFB7B7]/65 pb-1.5 text-[11px] font-medium tracking-[0.26em] text-[#F8F5F0] uppercase transition group-hover:border-[#F8F5F0]">
                <span>Relive This Scene</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </SectionReveal>
          </div>
        </div>
      </Link>

      {/* Supporting staggered photos underneath wide hero if present */}
      {supporting.length > 0 && (
        <div className="mx-auto max-w-3xl">
          <SupportingStrip items={supporting} />
        </div>
      )}
    </article>
  );
}

/**
 * Scene Variant B: Asymmetric Split Spread (Layered Photo Left + Sculptural Date & Story Right)
 */
function SplitSpreadScene({
  memory,
  sceneNum,
}: {
  memory: Memory;
  sceneNum: string;
}) {
  const dateParts = parseDateParts(memory.memory_date);
  const supporting = getSupportingMedia(memory);
  const insetMedia = supporting[0];
  const insetPreview = insetMedia
    ? insetMedia.thumbnail_url || insetMedia.signed_url
    : null;

  return (
    <article className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Layered Photo Composition (Left 7 cols) */}
      <div className="relative lg:col-span-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden -translate-x-3 translate-y-3 border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.045] sm:block"
        />
        <Link href={`/memories/${memory.slug}`} className="group relative block">
          <ImageReveal
            delay={0.06}
            duration={1.0}
            className="border border-[#F8F5F0]/18 bg-[#3B1E25] shadow-[0_22px_54px_-16px_rgba(16,6,9,0.52)]"
          >
            <SceneMediaVisual
              memory={memory}
              aspectClass="aspect-[4/3]"
              parallaxStrength={6}
            />
          </ImageReveal>

          {/* Layered corner supporting print if memory has > 1 photo */}
          {insetPreview && (
            <div className="absolute -right-4 -bottom-6 hidden w-36 border-4 border-[#4A262E] bg-[#3B1E25] shadow-2xl ring-1 ring-[#F8F5F0]/25 sm:block md:w-44">
              <ImageReveal delay={0.28} duration={0.9}>
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={insetPreview}
                    alt={insetMedia?.caption || memory.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </ImageReveal>
            </div>
          )}
        </Link>
      </div>

      {/* Sculptural Date & Editorial Narrative (Right 5 cols) */}
      <div className="lg:col-span-5 lg:pl-4">
        <SectionReveal delay={0.05} y={14}>
          <div className="flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-[#DFB7B7] uppercase">
            <span>Scene {sceneNum}</span>
            {memory.category && (
              <>
                <span className="h-px w-6 bg-[#DFB7B7]/60" />
                <span className="text-[#E9E0D5]/80">{memory.category}</span>
              </>
            )}
          </div>
        </SectionReveal>

        {/* Oversized Editorial Date Marker */}
        {dateParts && (
          <SectionReveal delay={0.12} y={18} className="mt-5">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-5xl font-light leading-none text-[#F8F5F0] sm:text-6xl">
                {dateParts.day}
              </span>
              <div className="text-xs tracking-[0.22em] text-[#E9E0D5]/80 uppercase">
                <span className="block">{dateParts.month}</span>
                <span className="block text-[#DFB7B7]">{dateParts.year}</span>
              </div>
            </div>
          </SectionReveal>
        )}

        <MaskedTextReveal delay={0.18} duration={0.95} className="mt-5">
          <h2 className="font-serif text-3xl font-light leading-[1.12] text-[#F8F5F0] sm:text-4xl lg:text-5xl">
            <Link
              href={`/memories/${memory.slug}`}
              className="transition-colors hover:text-[#DFB7B7]"
            >
              {memory.title}
            </Link>
          </h2>
        </MaskedTextReveal>

        <div className="my-5 h-px w-16 bg-[#DFB7B7]/65" />

        {memory.description && (
          <SectionReveal delay={0.26} y={16}>
            <p className="line-clamp-5 text-sm leading-[1.9] text-[#E9E0D5]/85 sm:text-base">
              {memory.description}
            </p>
          </SectionReveal>
        )}

        {memory.location && (
          <SectionReveal delay={0.32} y={10}>
            <p className="mt-5 inline-flex items-center gap-1.5 text-xs tracking-[0.14em] text-[#E9E0D5]/80 uppercase">
              <MapPin className="h-3.5 w-3.5 text-[#DFB7B7]" />
              {memory.location}
            </p>
          </SectionReveal>
        )}

        <SectionReveal delay={0.38} y={10} className="mt-7">
          <Link
            href={`/memories/${memory.slug}`}
            className="group inline-flex items-center gap-3 border-b border-[#DFB7B7]/55 pb-1.5 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
          >
            <span>Read Full Story</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform duration-300 group-hover:translate-x-1.5" />
          </Link>
        </SectionReveal>
      </div>
    </article>
  );
}

/**
 * Scene Variant C: Reversed Intimate Portrait Spread (Story + Supporting Filmstrip Left, Tall Portrait Right)
 */
function ReversedIntimateScene({
  memory,
  sceneNum,
}: {
  memory: Memory;
  sceneNum: string;
}) {
  const dateParts = parseDateParts(memory.memory_date);
  const supporting = getSupportingMedia(memory);

  return (
    <article className="relative overflow-hidden border border-[#F8F5F0]/14 bg-[#F8F5F0]/[0.045] px-5 py-12 backdrop-blur-sm sm:px-10 sm:py-16">
      {/* Subtle rose ambient glow inside the velvet panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(201,155,155,0.28),transparent_70%)] blur-2xl"
      />

      <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Narrative Left (6 cols) */}
        <div className="order-2 lg:order-1 lg:col-span-6">
          <SectionReveal delay={0.05} y={14}>
            <p className="text-[11px] font-medium tracking-[0.3em] text-[#DFB7B7] uppercase">
              Scene {sceneNum}
              {memory.category ? ` · ${memory.category}` : ""}
            </p>
          </SectionReveal>

          <MaskedTextReveal delay={0.14} duration={0.95} className="mt-3">
            <h2 className="font-serif text-3xl font-light leading-[1.12] text-[#F8F5F0] sm:text-4xl lg:text-5xl">
              <Link
                href={`/memories/${memory.slug}`}
                className="transition-colors hover:text-[#DFB7B7]"
              >
                {memory.title}
              </Link>
            </h2>
          </MaskedTextReveal>

          <SectionReveal delay={0.22} y={12}>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tracking-[0.16em] text-[#E9E0D5]/80 uppercase">
              {dateParts && (
                <span className="inline-flex items-center gap-1.5 text-[#F8F5F0]">
                  <Calendar className="h-3.5 w-3.5 text-[#DFB7B7]" />
                  {dateParts.month} {dateParts.day}, {dateParts.year}
                </span>
              )}
              {memory.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#DFB7B7]" />
                  {memory.location}
                </span>
              )}
            </div>
          </SectionReveal>

          <div className="my-6 h-px w-20 bg-[#DFB7B7]/45" />

          {memory.description && (
            <SectionReveal delay={0.28} y={16}>
              <p className="line-clamp-5 text-sm leading-[1.9] text-[#E9E0D5]/85 sm:text-base">
                {memory.description}
              </p>
            </SectionReveal>
          )}

          {supporting.length > 0 && (
            <SupportingStrip items={supporting.slice(0, 3)} />
          )}

          <SectionReveal delay={0.38} y={10} className="mt-8">
            <Link
              href={`/memories/${memory.slug}`}
              className="group inline-flex items-center gap-3 border-b border-[#DFB7B7]/55 pb-1.5 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
            >
              <span>Step Into This Moment</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
          </SectionReveal>
        </div>

        {/* Tall Layered Portrait Right (6 cols) */}
        <div className="relative order-1 lg:order-2 lg:col-span-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden translate-x-3 translate-y-3 border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.05] sm:block"
          />
          <Link href={`/memories/${memory.slug}`} className="group relative block">
            <ImageReveal
              delay={0.08}
              duration={1.0}
              className="border border-[#F8F5F0]/18 bg-[#3B1E25] shadow-[0_22px_54px_-16px_rgba(16,6,9,0.52)]"
            >
              <SceneMediaVisual
                memory={memory}
                aspectClass="aspect-[4/5]"
                parallaxStrength={6}
              />
            </ImageReveal>
          </Link>
        </div>
      </div>
    </article>
  );
}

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
      {/* Minimalist Hairline Category Index Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25, ease: CINEMATIC_EASE }}
        className="border-y border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.045] px-4 py-4 backdrop-blur-sm"
      >
        <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "relative pb-1.5 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors",
              selectedCategory === "all"
                ? "text-[#F8F5F0]"
                : "text-[#E9E0D5]/70 hover:text-[#F8F5F0]"
            )}
          >
            All Moments
            {selectedCategory === "all" && (
              <motion.span
                layoutId="moments-cat-underline"
                className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#DFB7B7]"
              />
            )}
          </button>

          {categoryTabs.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "relative pb-1.5 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors",
                  active
                    ? "text-[#F8F5F0]"
                    : "text-[#E9E0D5]/70 hover:text-[#F8F5F0]"
                )}
              >
                {cat}
                {active && (
                  <motion.span
                    layoutId="moments-cat-underline"
                    className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#DFB7B7]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="relative mt-16 border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.045] px-8 py-24 text-center backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-3 border border-[#DFB7B7]/25" />
          <Bookmark className="relative mx-auto h-7 w-7 text-[#DFB7B7]" />
          <h3 className="relative mt-5 font-serif text-3xl font-light text-[#F8F5F0]">
            Unforgettable Scenes Waiting to Be Framed
          </h3>
          <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#E9E0D5]/80">
            {memories.length === 0
              ? "Create your first special moment in the Admin Dashboard — each one will unfold here as a cinematic scene."
              : "No moments have been placed in this category yet."}
          </p>
          {selectedCategory !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="relative mt-7 border-b border-[#DFB7B7] pb-1 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase"
            >
              Return to All Moments
            </button>
          )}
        </div>
      ) : (
        /* Alternating Cinematic Scene Progression */
        <div className="mt-16 space-y-20 sm:mt-20 sm:space-y-28">
          {filtered.map((memory, idx) => {
            const sceneNum = String(idx + 1).padStart(2, "0");
            const variant = idx % 3;

            return (
              <div key={memory.id}>
                {variant === 0 ? (
                  <FeaturedCinemaScene memory={memory} sceneNum={sceneNum} />
                ) : variant === 1 ? (
                  <SplitSpreadScene memory={memory} sceneNum={sceneNum} />
                ) : (
                  <ReversedIntimateScene memory={memory} sceneNum={sceneNum} />
                )}

                {idx < filtered.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="mt-20 flex items-center justify-center gap-4 opacity-65 sm:mt-28"
                  >
                    <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#DFB7B7]/65" />
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#DFB7B7]" />
                    <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#DFB7B7]/65" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
