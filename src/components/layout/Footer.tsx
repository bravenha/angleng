"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { GeneralSettings } from "@/types/database";
import { useEasterEgg } from "@/components/animations/EasterEggProvider";

export function Footer({ general }: { general: GeneralSettings }) {
  const { triggerEasterEgg, enabled } = useEasterEgg();

  return (
    <footer className="border-t border-[#542E36]/10 bg-[#F8F5F0] py-14 text-center">
      <div className="mx-auto max-w-5xl px-6">
        <p className="font-serif text-2xl text-[#542E36] sm:text-3xl">
          {general.site_title}
        </p>
        <p className="mt-2 text-xs tracking-[0.22em] text-[#6E6562] uppercase">
          {general.partner_one} &amp; {general.partner_two} &middot;{" "}
          {general.duration_label}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs tracking-[0.18em] text-[#6E6562] uppercase">
          <Link href="/" className="transition hover:text-[#542E36]">
            Story
          </Link>
          <Link href="/chapters" className="transition hover:text-[#542E36]">
            Journey
          </Link>
          <Link href="/gallery" className="transition hover:text-[#542E36]">
            Gallery
          </Link>
          <Link href="/memories" className="transition hover:text-[#542E36]">
            Special Moments
          </Link>
          <Link href="/letter" className="transition hover:text-[#542E36]">
            Letter
          </Link>
        </div>

        <div className="editorial-rule mx-auto my-8 max-w-xs" />

        <div className="flex items-center justify-center gap-4 text-[11px] text-[#6E6562]/80">
          <span>{general.tagline}</span>
          {enabled && (
            <button
              type="button"
              onClick={() => triggerEasterEgg()}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[#C99B9B] transition hover:bg-[#E9E0D5]/60 hover:text-[#542E36]"
              title="Tap for a secret whisper"
              aria-label="Open hidden easter egg"
            >
              <Sparkles className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
