import {
  getPublishedChapters,
  getPublishedMedia,
  getPublishedMemories,
  getPublicStatsCounts,
  getSiteConfig,
} from "@/lib/supabase/queries";
import { HomeStoryExperience } from "@/components/story/HomeStoryExperience";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ opening?: string }>;
}) {
  const params = await searchParams;
  const [config, chapters, media, specialMemories, counts] = await Promise.all([
    getSiteConfig(),
    getPublishedChapters(),
    getPublishedMedia(6),
    getPublishedMemories({ specialOnly: true, limit: 3 }),
    getPublicStatsCounts(),
  ]);

  return (
    <HomeStoryExperience
      config={config}
      chapters={chapters}
      featuredMedia={media}
      specialMemories={specialMemories}
      counts={counts}
      forceOpening={params.opening === "1"}
    />
  );
}
