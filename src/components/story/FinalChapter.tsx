"use client";

import Link from "next/link";
import { RotateCcw, ArrowUpRight, Sparkles } from "lucide-react";
import type { SiteConfig } from "@/types/database";
import { Reveal } from "@/components/animations/Reveal";
import { useEasterEgg } from "@/components/animations/EasterEggProvider";

export function FinalChapter({
  config,
  onBackToBeginning,
}: {
  config: SiteConfig;
  onBackToBeginning?: () => void;
}) {
  const { triggerEasterEgg, enabled } = useEasterEgg();
  const hasMedia = Boolean(config.closingBackgroundUrl);
  const isVideo = config.closing.background_type === "video";

  return (
    <section className="relative flex min-h-[88vh] w-full items-center justify-center overflow-hidden bg-[#3D1F26] py-28 text-[#F8F5F0]">
      {/* Background visual */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {hasMedia && isVideo ? (
          <video
            src={config.closingBackgroundUrl!}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover opacity-45"
          />
        ) : hasMedia ? (
          <img
            src={config.closingBackgroundUrl!}
            alt="Closing chapter background"
            loading="lazy"
            className="h-full w-full object-cover opacity-45"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(circle at 75% 20%, rgba(201,155,155,0.26) 0%, transparent 48%), linear-gradient(160deg, #542E36 0%, #2B1419 100%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#241115]/92 via-[#3D1F26]/65 to-[#241115]/80" />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <Reveal>
          <p className="text-[11px] font-medium tracking-[0.34em] text-[#C99B9B] uppercase">
            Final Chapter &middot; To Be Continued&hellip;
          </p>

          <h2 className="mt-5 font-serif text-4xl font-light leading-tight text-[#F8F5F0] sm:text-6xl md:text-7xl">
            {config.closing.headline || "Four years down, forever to go."}
          </h2>

          <div className="mx-auto my-8 h-px w-20 bg-[#C99B9B]/55" />

          {config.closing.personal_message && (
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.07] px-6 py-7 backdrop-blur-md sm:px-10 sm:py-8">
              <p className="font-serif text-lg leading-relaxed text-[#F8F5F0]/95 sm:text-xl">
                {config.closing.personal_message}
              </p>
              <p className="mt-4 font-hand text-2xl text-[#C99B9B]">
                — {config.general.partner_one}
              </p>
            </div>
          )}

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/gallery"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#F8F5F0] px-7 py-3.5 text-xs font-medium tracking-[0.22em] text-[#542E36] uppercase transition hover:bg-[#E9E0D5] sm:w-auto"
            >
              <span>{config.closing.relive_label || "Relive Our Memories"}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            {onBackToBeginning ? (
              <button
                type="button"
                onClick={onBackToBeginning}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E9E0D5]/40 px-7 py-3.5 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0] hover:bg-white/10 sm:w-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {config.closing.home_label || "Back to the Beginning"}
                </span>
              </button>
            ) : (
              <Link
                href="/?opening=1"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E9E0D5]/40 px-7 py-3.5 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0] hover:bg-white/10 sm:w-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {config.closing.home_label || "Back to the Beginning"}
                </span>
              </Link>
            )}
          </div>

          {enabled && (
            <button
              type="button"
              onClick={() => triggerEasterEgg()}
              className="mt-10 inline-flex items-center gap-1.5 text-[11px] tracking-[0.22em] text-[#C99B9B]/75 uppercase transition hover:text-[#F8F5F0]"
            >
              <Sparkles className="h-3 w-3" />
              <span>Psst, tap here</span>
            </button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
