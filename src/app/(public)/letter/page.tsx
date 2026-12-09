import type { Metadata } from "next";
import { getPublishedLoveLetters } from "@/lib/supabase/queries";
import { LoveLetterExperience } from "@/components/story/LoveLetterExperience";
import { SharedStoryBackground } from "@/components/layout/SharedStoryBackground";
import { EditorialSectionHeading } from "@/components/layout/EditorialSectionHeading";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A Letter For You",
  description: "A personal love letter sealed for our fourth anniversary.",
};

export default async function LetterPage() {
  const letters = await getPublishedLoveLetters();

  return (
    <SharedStoryBackground variant="story">
      <div className="mx-auto max-w-5xl px-5 pt-36 pb-28 sm:px-8 sm:pt-44">
        <EditorialSectionHeading
          sectionNumber="IV"
          eyebrow="A Letter For You"
          title="From My Heart"
          italicAccent="to Yours"
          subtitle="Tap the wax seal whenever you are ready to unfold the letter."
          as="h1"
          className="mb-14"
        />

        <LoveLetterExperience letters={letters} />
      </div>
    </SharedStoryBackground>
  );
}
