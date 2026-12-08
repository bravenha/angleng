import type { Metadata } from "next";
import {
  getMemoryCategories,
  getPublishedChapters,
  getPublishedMedia,
} from "@/lib/supabase/queries";
import { MemoryGalleryClient } from "@/components/gallery/MemoryGalleryClient";
import { PageFade } from "@/components/animations/Reveal";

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

  return (
    <PageFade className="mx-auto max-w-6xl px-5 pt-32 pb-24 sm:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium tracking-[0.32em] text-[#542E36]/75 uppercase">
          Memory Gallery
        </p>
        <h1 className="mt-3 font-serif text-4xl font-light text-[#292626] sm:text-6xl">
          Our Little Moments
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6E6562] sm:text-base">
          A digital scrapbook of candid frames, quiet places, and moving videos
          saved across four years together.
        </p>
      </div>

      <div className="mt-12">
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
    </PageFade>
  );
}
