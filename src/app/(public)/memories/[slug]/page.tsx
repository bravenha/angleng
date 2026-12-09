import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, BookOpen } from "lucide-react";
import { getMemoryBySlug } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";
import { PageFade, Reveal } from "@/components/animations/Reveal";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { SharedStoryBackground } from "@/components/layout/SharedStoryBackground";
import { MediaStripGallery } from "@/components/gallery/MediaStripGallery";

export const dynamic = "force-dynamic";

export default async function MemoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const memory = await getMemoryBySlug(slug);
  if (!memory) notFound();

  const attachedMedia = memory.media ?? [];
  const heroMedia =
    attachedMedia.find((m) => m.id === memory.cover_media_id) ??
    attachedMedia[0];

  return (
    <SharedStoryBackground variant="moments">
      <PageFade className="mx-auto max-w-5xl px-5 pt-32 pb-24 sm:px-8">
      <Link
        href="/memories"
        className="inline-flex items-center gap-2 text-xs tracking-[0.22em] text-[#6E6562] uppercase transition hover:text-[#542E36]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Special Moments
      </Link>

      <header className="mt-8 text-center">
        {memory.category && (
          <p className="text-[11px] font-medium tracking-[0.3em] text-[#C99B9B] uppercase">
            {memory.category}
          </p>
        )}
        <h1 className="mt-3 font-serif text-4xl font-light text-[#292626] sm:text-6xl">
          {memory.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-5 text-xs text-[#6E6562]">
          {memory.memory_date && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#C99B9B]" />
              {formatDate(memory.memory_date)}
            </span>
          )}
          {memory.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#C99B9B]" />
              {memory.location}
            </span>
          )}
          {memory.chapter && (
            <Link
              href={`/chapters/${memory.chapter.slug}`}
              className="inline-flex items-center gap-1.5 text-[#542E36] underline-offset-4 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#C99B9B]" />
              {memory.chapter.title}
            </Link>
          )}
        </div>
      </header>

      {/* Primary Hero Photo or Video */}
      {heroMedia?.signed_url && (
        <ImageReveal className="editorial-print-shadow mt-10 border border-[#542E36]/14 bg-[#292626]">
          {heroMedia.media_type === "video" ? (
            <video
              src={heroMedia.signed_url}
              poster={heroMedia.thumbnail_url ?? undefined}
              controls
              playsInline
              preload="metadata"
              className="max-h-[72vh] w-full object-contain"
            />
          ) : (
            <img
              src={heroMedia.signed_url}
              alt={heroMedia.caption || memory.title}
              className="max-h-[72vh] w-full object-cover"
            />
          )}
        </ImageReveal>
      )}

      {/* Story narrative */}
      {memory.description && (
        <Reveal className="mx-auto mt-12 max-w-3xl">
          <div className="paper-surface rounded-2xl border border-[#542E36]/10 px-7 py-10 sm:px-12 sm:py-12">
            <p className="whitespace-pre-line font-serif text-lg leading-[1.95] text-[#292626]/90 sm:text-xl">
              {memory.description}
            </p>
          </div>
        </Reveal>
      )}

      {/* Supporting Gallery */}
      {attachedMedia.length > 0 && (
        <section className="mt-16">
          <div className="mb-7 text-center">
            <p className="text-[11px] font-medium tracking-[0.28em] text-[#542E36]/75 uppercase">
              Supporting Gallery
            </p>
            <h2 className="mt-2 font-serif text-3xl font-light text-[#292626]">
              Captured From This Moment
            </h2>
          </div>
          <MediaStripGallery media={attachedMedia} />
        </section>
      )}
    </PageFade>
    </SharedStoryBackground>
  );
}
