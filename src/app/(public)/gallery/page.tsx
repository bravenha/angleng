import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getMemoryCategories,
  getPublishedChapters,
  getPublishedMedia,
} from "@/lib/supabase/queries";
import { MemoryGalleryClient } from "@/components/gallery/MemoryGalleryClient";
import { SharedStoryBackground } from "@/components/layout/SharedStoryBackground";
import { EditorialSectionHeading } from "@/components/layout/EditorialSectionHeading";
import { SectionReveal } from "@/components/animations/SectionReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Memory Gallery",
  description: "Our Little Moments — photos and videos from four years together.",
};

export default async function GalleryPage() {
  const [media, chapters, categories] = await Promise.all([
    getPublishedMedia(),
    getPublishedChapters(),
    getMemoryCategories(),
  ]);

  const photoCount = media.filter((m) => m.media_type === "image").length;
  const videoCount = media.filter((m) => m.media_type === "video").length;
  const metaParts: string[] = [];
  if (photoCount > 0) {
    metaParts.push(`${photoCount} ${photoCount === 1 ? "Photograph" : "Photographs"}`);
  }
  if (videoCount > 0) {
    metaParts.push(`${videoCount} ${videoCount === 1 ? "Film" : "Films"}`);
  }
  if (chapters.length > 0) {
    metaParts.push(`${chapters.length} Chapters`);
  }

  return (
    <SharedStoryBackground variant="gallery">
      <div className="mx-auto max-w-6xl px-5 pt-36 pb-28 sm:px-8 sm:pt-44">
        <EditorialSectionHeading
          sectionNumber="II"
          eyebrow="Memory Gallery"
          title="Our Little"
          italicAccent="Moments"
          subtitle="A quiet photography archive of candid light, shared places, and moving frames preserved across four years together."
          meta={metaParts}
          as="h1"
        />

        <div className="mt-14">
          <MemoryGalleryClient
            media={media}
            chapters={chapters.map((c) => ({
              id: c.id,
              title: c.title,
              year: c.year,
              slug: c.slug,
            }))}
            categories={categories}
          />
        </div>

        {/* Quiet Editorial Continuation Footer */}
        <SectionReveal className="mt-24">
          <div className="mb-12 h-px bg-gradient-to-r from-transparent via-[#DFB7B7]/40 to-transparent" />
          <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-[11px] tracking-[0.28em] text-[#DFB7B7] uppercase">
                Next in the Story
              </p>
              <p className="mt-1 font-serif text-2xl font-light text-[#F8F5F0] sm:text-3xl">
                Read the stories behind our{" "}
                <span className="italic text-[#DFB7B7]">Special Moments</span>
              </p>
            </div>
            <Link
              href="/memories"
              className="group inline-flex items-center gap-2.5 border-b border-[#DFB7B7]/55 pb-1.5 text-xs font-medium tracking-[0.24em] text-[#F8F5F0] uppercase transition hover:border-[#F8F5F0]"
            >
              <span>Explore Special Moments</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#DFB7B7] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </SectionReveal>
      </div>
    </SharedStoryBackground>
  );
}
