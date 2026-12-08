"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  X,
  Film,
} from "lucide-react";
import Link from "next/link";
import type { MediaItem } from "@/types/database";
import { formatDate } from "@/lib/utils";

interface LightboxModalProps {
  items: MediaItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const item = activeIndex !== null ? items[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (e.key === "ArrowLeft" && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [activeIndex, items.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {item && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex flex-col bg-[#1B1717]/95 text-[#F8F5F0] backdrop-blur-md"
          onClick={onClose}
        >
          {/* Top bar */}
          <div
            className="flex items-center justify-between px-4 py-4 sm:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#E9E0D5]/75 uppercase">
              <span>
                {activeIndex + 1} / {items.length}
              </span>
              {item.chapter && (
                <Link
                  href={`/chapters/${item.chapter.slug}`}
                  onClick={onClose}
                  className="hidden rounded-full border border-[#E9E0D5]/20 px-3 py-1 transition hover:border-[#C99B9B] hover:text-[#C99B9B] sm:inline-block"
                >
                  {item.chapter.title}
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#E9E0D5]/20 p-2 text-[#F8F5F0] transition hover:bg-white/10"
              aria-label="Close viewer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center media stage */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16">
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex - 1 + items.length) % items.length);
                }}
                className="absolute left-2 z-10 rounded-full border border-white/15 bg-black/40 p-2.5 text-[#F8F5F0] transition hover:bg-black/70 sm:left-6 sm:p-3"
                aria-label="Previous memory"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-full max-w-5xl flex-col items-center justify-center"
            >
              {item.media_type === "video" ? (
                item.signed_url ? (
                  <video
                    key={item.signed_url}
                    src={item.signed_url}
                    poster={item.thumbnail_url ?? undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-[68vh] w-auto max-w-full rounded-xl bg-black shadow-2xl"
                  />
                ) : (
                  <div className="flex h-64 w-80 flex-col items-center justify-center rounded-xl bg-white/5 text-[#E9E0D5]/70">
                    <Film className="mb-2 h-8 w-8" />
                    <span className="text-sm">Video unavailable</span>
                  </div>
                )
              ) : item.signed_url ? (
                <img
                  src={item.signed_url}
                  alt={item.caption || item.file_name}
                  className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
                />
              ) : null}
            </motion.div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex + 1) % items.length);
                }}
                className="absolute right-2 z-10 rounded-full border border-white/15 bg-black/40 p-2.5 text-[#F8F5F0] transition hover:bg-black/70 sm:right-6 sm:p-3"
                aria-label="Next memory"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Animated caption panel */}
          <motion.div
            key={`caption-${item.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full max-w-3xl px-6 pt-3 pb-7 text-center"
          >
            {item.caption && (
              <p className="font-serif text-xl font-normal text-[#F8F5F0] sm:text-2xl">
                {item.caption}
              </p>
            )}
            {item.description && (
              <p className="mt-1.5 text-sm leading-relaxed text-[#E9E0D5]/80">
                {item.description}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[#C99B9B]">
              {item.taken_at && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(item.taken_at)}
                </span>
              )}
              {item.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {item.location}
                </span>
              )}
              {item.category && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-[#E9E0D5]">
                  {item.category}
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
