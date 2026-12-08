import type { Metadata } from "next";
import { getPublishedLoveLetters } from "@/lib/supabase/queries";
import { LoveLetterExperience } from "@/components/story/LoveLetterExperience";
import { PageFade } from "@/components/animations/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A Letter For You",
  description: "A personal love letter sealed for our fourth anniversary.",
};

export default async function LetterPage() {
  const letters = await getPublishedLoveLetters();

  return (
    <PageFade className="mx-auto max-w-5xl px-5 pt-32 pb-28 sm:px-8">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <p className="text-[11px] font-medium tracking-[0.32em] text-[#542E36]/75 uppercase">
          A Letter For You
        </p>
        <h1 className="mt-3 font-serif text-4xl font-light text-[#292626] sm:text-6xl">
          From My Heart to Yours
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6E6562] sm:text-base">
          Tap the seal whenever you are ready to unfold the letter.
        </p>
      </div>

      <LoveLetterExperience letters={letters} />
    </PageFade>
  );
}
