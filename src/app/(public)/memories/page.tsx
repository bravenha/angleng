import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getMemoryCategories,
  getPublishedMemories,
} from "@/lib/supabase/queries";
import { SpecialMomentsClient } from "@/components/story/SpecialMomentsClient";
import { SharedStoryBackground } from "@/components/layout/SharedStoryBackground";
import { EditorialSectionHeading } from "@/components/layout/EditorialSectionHeading";
import { SectionReveal } from "@/components/animations/SectionReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Special Moments",
  description: "The moments we will never forget.",
};

export default async function MemoriesPage() {
  const [memories, categories] = await Promise.all([
    getPublishedMemories(),
    getMemoryCategories(),
  ]);

  const metaParts: string[] = [];
  if (memories.length > 0) {
    metaParts.push(
      `${memories.length} ${memories.length === 1 ? "Scene" : "Scenes"}`
    );
  }
  if (categories.length > 0) {
    metaParts.push(`${categories.length} Themes`);
  }

  return (
    <SharedStoryBackground variant="moments">
      <div className="mx-auto max-w-6xl px-5 pt-36 pb-28 sm:px-8 sm:pt-44">
        <EditorialSectionHeading
          sectionNumber="III"
          eyebrow="Special Moments"
          title="The Moments We Will"
          italicAccent="Never Forget"
          subtitle="First dates, first journeys, quiet anniversaries, and the unscripted days that became scenes in the film of our four years together."
          meta={metaParts}
          as="h1"
        />

        <div className="mt-14">
          <SpecialMomentsClient memories={memories} categories={categories} />
        </div>

        {/* Quiet Editorial Bridge to the Love Letter */}
        <SectionReveal className="mt-24">
          <div className="mb-12 h-px bg-gradient-to-r from-transparent via-[#DFB7B7]/40 to-transparent" />
          <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-[11px] tracking-[0.28em] text-[#DFB7B7] uppercase">
                A Quiet Finale
              </p>
              <p className="mt-1 font-serif text-2xl font-light text-[#F8F5F0] sm:text-3xl">
                Unseal what was written for you in{" "}
                <span className="italic text-[#DFB7B7]">A Letter For You</span>
              </p>
            </div>
            <Link
              href="/letter"
              className="group inline-flex items-center gap-2.5 border-b border-[#DFB7B7]/55 pb-1.5 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
            >
              <span>Open The Letter</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </SectionReveal>
      </div>
    </SharedStoryBackground>
  );
}
