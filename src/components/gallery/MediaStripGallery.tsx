"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { MediaItem } from "@/types/database";
import { formatShortDate } from "@/lib/utils";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { LightboxModal } from "@/components/gallery/LightboxModal";

export function MediaStripGallery({ media }: { media: MediaItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (media.length === 0) return null;

  return (
    <>
      <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        {media.map((item, idx) => (
          <div key={item.id} className="break-inside-avoid">
            <ImageReveal
              delay={(idx % 3) * 0.07}
              duration={0.85}
              className="border border-[#F8F5F0]/16 bg-[#3B1E25] shadow-lg"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group relative block w-full text-left"
              >
                {item.media_type === "video" ? (
                  <div className="relative aspect-[4/3] w-full bg-[#241115]">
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
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/45 bg-[#542E36]/80 text-white backdrop-blur-sm">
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
                  <div className="border-t border-[#F8F5F0]/10 bg-[#3B1E25] px-4 py-3">
                    {item.caption && (
                      <p className="font-serif text-base text-[#F8F5F0]">
                        {item.caption}
                      </p>
                    )}
                    {item.taken_at && (
                      <p className="mt-0.5 text-[11px] text-[#E9E0D5]/65">
                        {formatShortDate(item.taken_at)}
                      </p>
                    )}
                  </div>
                )}
              </button>
            </ImageReveal>
          </div>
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
