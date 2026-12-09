"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { GeneralSettings } from "@/types/database";
import { useEasterEgg } from "@/components/animations/EasterEggProvider";

export function Footer({ general }: { general: GeneralSettings }) {
  const { triggerEasterEgg, enabled } = useEasterEgg();

  return (
    <footer className="border-t border-[#F8F5F0]/12 bg-[#33181E] py-14 text-center text-[#F8F5F0]">
      <div className="mx-auto max-w-5xl px-6">
        <p className="font-serif text-2xl font-light text-[#F8F5F0] sm:text-3xl">
          {general.site_title}
        </p>
        <p className="mt-2 text-xs tracking-[0.22em] text-[#DFB7B7] uppercase">
          {general.partner_one} &amp; {general.partner_two} &middot;{" "}
          {general.duration_label}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs tracking-[0.18em] text-[#E9E0D5]/75 uppercase">
          <Link href="/" className="transition hover:text-[#F8F5F0]">
            Story
          </Link>
          <Link href="/chapters" className="transition hover:text-[#F8F5F0]">
            Journey
          </Link>
          <Link href="/gallery" className="transition hover:text-[#F8F5F0]">
            Gallery
          </Link>
          <Link href="/memories" className="transition hover:text-[#F8F5F0]">
            Special Moments
          </Link>
          <Link href="/letter" className="transition hover:text-[#F8F5F0]">
            Letter
          </Link>
        </div>

        <div className="mx-auto my-8 h-px max-w-xs bg-gradient-to-r from-transparent via-[#DFB7B7]/40 to-transparent" />

        <div className="flex items-center justify-center gap-4 text-[11px] text-[#E9E0D5]/65">
          <span>{general.tagline}</span>
          {enabled && (
            <button
              type="button"
              onClick={() => triggerEasterEgg()}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[#DFB7B7] transition hover:bg-white/10 hover:text-[#F8F5F0]"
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
