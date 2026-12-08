import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedChapters } from "@/lib/supabase/queries";
import { JourneyTimeline } from "@/components/timeline/JourneyTimeline";
import { PageFade } from "@/components/animations/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Journey",
  description: "Explore every chapter of our four years together.",
};

export default async function ChaptersPage() {
  const chapters = await getPublishedChapters();

  return (
    <PageFade className="pt-28 pb-16">
      {/* Chapter quick progress navigation bar */}
      {chapters.length > 0 && (
        <div className="mx-auto max-w-4xl px-5 pt-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#542E36]/12 bg-[#FBF8F3] px-4 py-2.5 shadow-sm">
            {chapters.map((ch, idx) => (
              <Link
                key={ch.id}
                href={`/chapters/${ch.slug}`}
                className="rounded-full px-3.5 py-1 text-xs font-medium tracking-wider text-[#542E36] transition hover:bg-[#542E36] hover:text-[#F8F5F0]"
              >
                {String(ch.chapter_number || idx + 1).padStart(2, "0")}.{" "}
                {ch.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <JourneyTimeline chapters={chapters} />
    </PageFade>
  );
}
