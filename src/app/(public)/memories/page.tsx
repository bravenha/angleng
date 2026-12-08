import type { Metadata } from "next";
import {
  getMemoryCategories,
  getPublishedMemories,
} from "@/lib/supabase/queries";
import { SpecialMomentsClient } from "@/components/story/SpecialMomentsClient";
import { PageFade } from "@/components/animations/Reveal";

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

  return (
    <PageFade className="mx-auto max-w-6xl px-5 pt-32 pb-24 sm:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium tracking-[0.32em] text-[#542E36]/75 uppercase">
          Special Moments
        </p>
        <h1 className="mt-3 font-serif text-4xl font-light text-[#292626] sm:text-6xl">
          The Moments We Will Never Forget
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6E6562] sm:text-base">
          First dates, first trips, anniversaries, celebrations, and the quiet
          ordinary days that stayed with us forever.
        </p>
      </div>

      <div className="mt-12">
        <SpecialMomentsClient memories={memories} categories={categories} />
      </div>
    </PageFade>
  );
}
