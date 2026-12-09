import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedChapters } from "@/lib/supabase/queries";
import { ScrollTimeline } from "@/components/timeline/ScrollTimeline";
import { SharedStoryBackground } from "@/components/layout/SharedStoryBackground";
import { EditorialSectionHeading } from "@/components/layout/EditorialSectionHeading";
import { SectionReveal } from "@/components/animations/SectionReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Journey",
  description: "Explore every chapter of our four years together.",
};

export default async function ChaptersPage() {
  const chapters = await getPublishedChapters();

  const totalMemories = chapters.reduce(
    (sum, c) => sum + (c.memory_count ?? 0),
    0
  );
  const totalMedia = chapters.reduce(
    (sum, c) => sum + (c.media_count ?? 0),
    0
  );

  const metaParts: string[] = [];
  if (chapters.length > 0) {
    metaParts.push(
      `${chapters.length} ${chapters.length === 1 ? "Chapter" : "Chapters"}`
    );
  }
  if (totalMemories > 0) {
    metaParts.push(
      `${totalMemories} ${totalMemories === 1 ? "Story" : "Stories"}`
    );
  }
  if (totalMedia > 0) {
    metaParts.push(`${totalMedia} Captured Moments`);
  }

  return (
    <SharedStoryBackground variant="journey">
      {/* Framed Editorial Opening Header */}
      <section className="relative px-5 pt-36 pb-12 sm:px-8 sm:pt-44 sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <EditorialSectionHeading
            sectionNumber="I"
            eyebrow="Our Journey"
            title="Four Years, Written in"
            italicAccent="Chapters"
            subtitle="Every season carried its own light, quiet milestones, and turning points. Follow the line below to walk back through our story year by year."
            meta={metaParts}
            as="h1"
          />

          {/* Quiet editorial chapter index strip */}
          {chapters.length > 0 && (
            <SectionReveal delay={0.35} y={14} className="mt-12">
              <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-3 border-y border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.03] py-4">
                {chapters.map((ch, idx) => {
                  const num = String(ch.chapter_number || idx + 1).padStart(
                    2,
                    "0"
                  );
                  return (
                    <a
                      key={ch.id}
                      href={`#chapter-${ch.slug}`}
                      className="group inline-flex items-baseline gap-2 text-xs tracking-[0.18em] text-[#E9E0D5]/80 uppercase transition-colors hover:text-[#F8F5F0]"
                    >
                      <span className="font-serif text-sm italic text-[#DFB7B7] transition-colors group-hover:text-[#F8F5F0]">
                        {num}
                      </span>
                      <span>{ch.title}</span>
                    </a>
                  );
                })}
              </div>
            </SectionReveal>
          )}
        </div>
      </section>

      {/* Main Scroll-Driven Timeline */}
      <ScrollTimeline chapters={chapters} showHeader={false} showRail />

      {/* Editorial Epilogue Bridge to Gallery & Special Moments */}
      <section className="mx-auto max-w-5xl px-5 pt-10 pb-28 sm:px-8">
        <SectionReveal>
          <div className="relative overflow-hidden border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.05] px-7 py-14 text-center backdrop-blur-sm sm:px-14">
            <div className="pointer-events-none absolute inset-3 border border-[#DFB7B7]/25" />
            <p className="relative text-[11px] font-medium tracking-[0.32em] text-[#DFB7B7] uppercase">
              Continue Exploring
            </p>
            <h2 className="relative mt-3 font-serif text-3xl font-light text-[#F8F5F0] sm:text-4xl">
              Step Inside the Scrapbook &amp;{" "}
              <span className="italic text-[#DFB7B7]">Special Moments</span>
            </h2>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-6">
              <Link
                href="/gallery"
                className="group inline-flex items-center gap-2.5 border-b border-[#DFB7B7]/55 pb-1.5 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
              >
                <span>Open Memory Gallery</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/memories"
                className="group inline-flex items-center gap-2.5 border-b border-[#DFB7B7]/55 pb-1.5 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
              >
                <span>View Special Moments</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </SectionReveal>
      </section>
    </SharedStoryBackground>
  );
}
