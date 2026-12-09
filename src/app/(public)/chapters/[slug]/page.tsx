import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  BookOpen,
} from "lucide-react";
import { getChapterBySlug } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";
import { PageFade, Reveal } from "@/components/animations/Reveal";
import { SharedStoryBackground } from "@/components/layout/SharedStoryBackground";
import { MediaStripGallery } from "@/components/gallery/MediaStripGallery";

export const dynamic = "force-dynamic";

export default async function ChapterDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getChapterBySlug(slug);
  if (!data) notFound();

  const { chapter, memories, media, allChapters } = data;
  const currentIdx = allChapters.findIndex((c) => c.id === chapter.id);
  const prevChapter = currentIdx > 0 ? allChapters[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < allChapters.length - 1
      ? allChapters[currentIdx + 1]
      : null;

  const chapterNum = String(chapter.chapter_number || currentIdx + 1).padStart(
    2,
    "0"
  );

  return (
    <SharedStoryBackground variant="journey">
      <PageFade className="pb-24">
        {/* Chapter Cover Hero */}
        <section className="relative flex min-h-[62vh] items-end overflow-hidden border-b border-[#F8F5F0]/12 bg-[#34181F] pt-32 pb-16 text-[#F8F5F0]">
          <div className="pointer-events-none absolute inset-0">
            {chapter.cover_url ? (
              <img
                src={chapter.cover_url}
                alt={chapter.title}
                className="h-full w-full object-cover opacity-50"
              />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background:
                    "radial-gradient(circle at 25% 30%, rgba(201,155,155,0.28), transparent 50%), linear-gradient(155deg, #542E36 0%, #2B1419 100%)",
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#261216]/95 via-[#3D1F26]/55 to-[#261216]/55" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8">
            <Link
              href="/chapters"
              className="inline-flex items-center gap-2 text-xs tracking-[0.22em] text-[#E9E0D5]/80 uppercase transition hover:text-[#F8F5F0]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Chapters
            </Link>

            <p className="mt-8 text-xs font-medium tracking-[0.32em] text-[#DFB7B7] uppercase">
              {chapter.subtitle || `Chapter ${chapterNum}`}
              {chapter.year ? ` · ${chapter.year}` : ""}
            </p>

            <h1 className="mt-3 font-serif text-4xl font-light sm:text-6xl md:text-7xl">
              {chapter.title}
            </h1>

            {chapter.description && (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E9E0D5]/90 sm:text-lg">
                {chapter.description}
              </p>
            )}

            {(chapter.period_start || chapter.period_end) && (
              <p className="mt-5 text-xs tracking-[0.2em] text-[#DFB7B7] uppercase">
                {chapter.period_start ? formatDate(chapter.period_start) : ""}
                {chapter.period_start && chapter.period_end ? " — " : ""}
                {chapter.period_end ? formatDate(chapter.period_end) : ""}
              </p>
            )}

            {/* Chapter position indicator */}
            {allChapters.length > 1 && (
              <div className="mt-8 flex items-center gap-2">
                {allChapters.map((c) => (
                  <Link
                    key={c.id}
                    href={`/chapters/${c.slug}`}
                    title={c.title}
                    className={`h-1.5 rounded-full transition-all ${
                      c.id === chapter.id
                        ? "w-10 bg-[#DFB7B7]"
                        : "w-3 bg-white/30 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Personal Note */}
        {chapter.personal_note && (
          <section className="mx-auto max-w-3xl px-5 pt-16 sm:px-8">
            <Reveal className="border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.05] p-8 text-center backdrop-blur-sm sm:p-10">
              <p className="font-serif text-xl italic leading-relaxed text-[#F8F5F0] sm:text-2xl">
                &ldquo;{chapter.personal_note}&rdquo;
              </p>
            </Reveal>
          </section>
        )}

        {/* Chapter Memories */}
        <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
          <Reveal>
            <p className="text-[11px] font-medium tracking-[0.28em] text-[#DFB7B7] uppercase">
              Stories From This Chapter
            </p>
            <h2 className="mt-2 font-serif text-3xl font-light text-[#F8F5F0] sm:text-4xl">
              Moments Kept Along The Way
            </h2>
          </Reveal>

          {memories.length === 0 ? (
            <div className="mt-8 border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.045] px-6 py-12 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-[#DFB7B7]" />
              <p className="mt-3 font-serif text-xl text-[#F8F5F0]">
                No stories added to this chapter yet
              </p>
              <p className="mt-1 text-sm text-[#E9E0D5]/75">
                Assign memories to this chapter from the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2">
              {memories.map((mem, idx) => (
                <Reveal key={mem.id} delay={idx * 0.06}>
                  <Link
                    href={`/memories/${mem.slug}`}
                    className="group flex h-full flex-col overflow-hidden border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.05] shadow-lg transition hover:-translate-y-1 hover:border-[#DFB7B7]/45 hover:bg-[#F8F5F0]/[0.08]"
                  >
                    {mem.cover_url && (
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#2E151B]">
                        <img
                          src={mem.cover_url}
                          alt={mem.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#E9E0D5]/80">
                        {mem.category && (
                          <span className="border border-[#DFB7B7]/35 bg-[#F8F5F0]/[0.06] px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-[#DFB7B7] uppercase">
                            {mem.category}
                          </span>
                        )}
                        {mem.memory_date && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#DFB7B7]" />
                            {formatDate(mem.memory_date)}
                          </span>
                        )}
                        {mem.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#DFB7B7]" />
                            {mem.location}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 font-serif text-2xl text-[#F8F5F0] group-hover:text-[#DFB7B7]">
                        {mem.title}
                      </h3>
                      {mem.description && (
                        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#E9E0D5]/80">
                          {mem.description}
                        </p>
                      )}
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.2em] text-[#DFB7B7] uppercase">
                        Read Memory
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* Chapter Photo & Video Gallery */}
        {media.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
            <Reveal className="mb-8">
              <p className="text-[11px] font-medium tracking-[0.28em] text-[#DFB7B7] uppercase">
                Chapter Gallery
              </p>
              <h2 className="mt-2 font-serif text-3xl font-light text-[#F8F5F0] sm:text-4xl">
                Photos &amp; Videos ({media.length})
              </h2>
            </Reveal>
            <MediaStripGallery media={media} />
          </section>
        )}

        {/* Prev / Next Chapter Navigation */}
        <nav className="mx-auto mt-20 max-w-5xl border-t border-[#F8F5F0]/14 px-5 pt-10 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            {prevChapter ? (
              <Link
                href={`/chapters/${prevChapter.slug}`}
                className="group inline-flex items-center gap-3 text-left"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F5F0]/25 text-[#F8F5F0] transition group-hover:bg-[#F8F5F0] group-hover:text-[#3D1F26]">
                  <ArrowLeft className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] tracking-[0.24em] text-[#DFB7B7] uppercase">
                    Previous Chapter
                  </p>
                  <p className="font-serif text-xl text-[#F8F5F0] group-hover:text-[#DFB7B7]">
                    {prevChapter.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextChapter ? (
              <Link
                href={`/chapters/${nextChapter.slug}`}
                className="group inline-flex items-center justify-end gap-3 text-right"
              >
                <div>
                  <p className="text-[10px] tracking-[0.24em] text-[#DFB7B7] uppercase">
                    Next Chapter
                  </p>
                  <p className="font-serif text-xl text-[#F8F5F0] group-hover:text-[#DFB7B7]">
                    {nextChapter.title}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F5F0]/25 text-[#F8F5F0] transition group-hover:bg-[#F8F5F0] group-hover:text-[#3D1F26]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ) : (
              <Link
                href="/letter"
                className="group inline-flex items-center justify-end gap-3 text-right"
              >
                <div>
                  <p className="text-[10px] tracking-[0.24em] text-[#DFB7B7] uppercase">
                    Continue Reading
                  </p>
                  <p className="font-serif text-xl text-[#F8F5F0] group-hover:text-[#DFB7B7]">
                    A Letter For You
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F5F0]/25 text-[#F8F5F0] transition group-hover:bg-[#F8F5F0] group-hover:text-[#3D1F26]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            )}
          </div>
        </nav>
      </PageFade>
    </SharedStoryBackground>
  );
}
