"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { MediaItem } from "@/types/database";
import { formatShortDate } from "@/lib/utils";
import { LightboxModal } from "@/components/gallery/LightboxModal";

export function MediaStripGallery({ media }: { media: MediaItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (media.length === 0) return null;

  return (
    <>
      <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
        {media.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#542E36]/10 bg-[#FBF8F3] text-left shadow-sm transition hover:shadow-lg"
          >
            {item.media_type === "video" ? (
              <div className="relative aspect-[4/3] w-full bg-[#292626]">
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
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-[#542E36]/80 text-white backdrop-blur-sm">
                    <Play className="ml-0.5 h-5 w-5" />
                  </span>
                </div>
              </div>
            ) : (
              item.signed_url && (
                <img
                  src={item.signed_url}
                  alt={item.caption || item.file_name}
                  loading="lazy"
                  className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              )
            )}

            {(item.caption || item.taken_at) && (
              <div className="px-4 py-3">
                {item.caption && (
                  <p className="font-serif text-base text-[#292626]">
                    {item.caption}
                  </p>
                )}
                {item.taken_at && (
                  <p className="mt-0.5 text-[11px] text-[#6E6562]">
                    {formatShortDate(item.taken_at)}
                  </p>
                )}
              </div>
            )}
          </button>
        ))}
      </div>

      <LightboxModal
        items={media}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </>
  );
}
