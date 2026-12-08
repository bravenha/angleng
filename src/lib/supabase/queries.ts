import { cache } from "react";
import type {
  BucketName,
  Chapter,
  ClosingSettings,
  EasterEggSettings,
  GeneralSettings,
  LoveLetter,
  MediaItem,
  Memory,
  MemoryCategory,
  MusicTrack,
  OpeningSettings,
  SiteConfig,
  StatsSettings,
  ThemeSettings,
  VisitorGateSettings,
} from "@/types/database";
import { createClient } from "./server";
import { signStorageUrls, type StorageRef } from "./storage";

export const DEFAULT_GENERAL: GeneralSettings = {
  site_title: "4 Years of Us",
  tagline: "Four Years, Countless Memories, One Beautiful Story.",
  partner_one: "Braven",
  partner_two: "Sani",
  anniversary_date: "2022-06-14",
  duration_label: "4 Years",
  seo_description:
    "A little place where our memories live forever — celebrating 4 years of Braven & Sani.",
};

export const DEFAULT_OPENING: OpeningSettings = {
  headline: "A little place where our memories live forever.",
  cta_label: "Open Our Story",
  background_path: null,
  background_type: "image",
  background_bucket: "website-assets",
  show_particles: true,
};

export const DEFAULT_CLOSING: ClosingSettings = {
  headline: "Four years down, forever to go.",
  personal_message:
    'ang, ang buka folder ang simpan sini di laptop ang, terus teken tombol view diatas terus show terus show hidden file, terus nanti ada file "readme" ang baca yah',
  background_path: null,
  background_type: "image",
  background_bucket: "website-assets",
  relive_label: "Relive Our Memories",
  home_label: "Back to the Beginning",
};

export const DEFAULT_STATS: StatsSettings = {
  years_override: 4,
  days_override: 1461,
  auto_calculate_time: false,
  combined_media_base: 27395,
  include_uploaded_in_combined: true,
  trips_label: "Countless",
  memories_label: "Countless",
};

export const DEFAULT_EASTER_EGGS: EasterEggSettings = {
  enabled: true,
  phrases: [
    "teles ang",
    "ang leng",
    "mbulesang",
    "mi",
    "pa",
    "moi",
    "poi",
    "ki",
    "kiru",
  ],
  secret_note_title: "A Little Secret Just For You",
  secret_note_body:
    "Every nickname, every inside joke, every quiet laugh we share — they are my favorite language in the world.",
};

export const DEFAULT_VISITOR_GATE: VisitorGateSettings = {
  enabled: false,
  title: "For Braven & Sani Only",
  subtitle: "Enter our private passcode to open the story.",
  hint: "",
};

export const DEFAULT_THEME: ThemeSettings = {
  accent: "#C99B9B",
  autoplay_music_after_interaction: false,
};

export async function verifyAdminSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { isAdmin: false as const, user: null, supabase };
  }

  const { data: isAdmin } = await supabase.rpc("check_is_admin");
  if (!isAdmin) {
    return { isAdmin: false as const, user, supabase };
  }

  return { isAdmin: true as const, user, supabase };
}

export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("site_settings")
    .select("key, value")
    .eq("is_public", true);

  const map = new Map<string, Record<string, unknown>>();
  for (const row of rows ?? []) {
    map.set(row.key, (row.value as Record<string, unknown>) ?? {});
  }

  const general: GeneralSettings = {
    ...DEFAULT_GENERAL,
    ...(map.get("general") as Partial<GeneralSettings> | undefined),
  };
  const opening: OpeningSettings = {
    ...DEFAULT_OPENING,
    ...(map.get("opening") as Partial<OpeningSettings> | undefined),
  };
  const closing: ClosingSettings = {
    ...DEFAULT_CLOSING,
    ...(map.get("closing") as Partial<ClosingSettings> | undefined),
  };
  const stats: StatsSettings = {
    ...DEFAULT_STATS,
    ...(map.get("stats") as Partial<StatsSettings> | undefined),
  };
  const easter_eggs: EasterEggSettings = {
    ...DEFAULT_EASTER_EGGS,
    ...(map.get("easter_eggs") as Partial<EasterEggSettings> | undefined),
  };
  const visitor_gate: VisitorGateSettings = {
    ...DEFAULT_VISITOR_GATE,
    ...(map.get("visitor_gate") as Partial<VisitorGateSettings> | undefined),
  };
  const theme: ThemeSettings = {
    ...DEFAULT_THEME,
    ...(map.get("theme") as Partial<ThemeSettings> | undefined),
  };

  const refs: StorageRef[] = [];
  if (opening.background_path) {
    refs.push({
      bucket: opening.background_bucket || "website-assets",
      path: opening.background_path,
    });
  }
  if (closing.background_path) {
    refs.push({
      bucket: closing.background_bucket || "website-assets",
      path: closing.background_path,
    });
  }

  const signed = await signStorageUrls(refs);
  const openingBackgroundUrl = opening.background_path
    ? signed.get(
        `${opening.background_bucket || "website-assets"}:${opening.background_path.replace(/^\/+/, "")}`
      ) ?? null
    : null;
  const closingBackgroundUrl = closing.background_path
    ? signed.get(
        `${closing.background_bucket || "website-assets"}:${closing.background_path.replace(/^\/+/, "")}`
      ) ?? null
    : null;

  return {
    general,
    opening,
    closing,
    stats,
    easter_eggs,
    visitor_gate,
    theme,
    openingBackgroundUrl,
    closingBackgroundUrl,
  };
});

export async function getPublishedChapters(): Promise<Chapter[]> {
  const supabase = await createClient();
  const [{ data: chapters }, { data: memories }, { data: media }] =
    await Promise.all([
      supabase
        .from("chapters")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("chapter_number", { ascending: true }),
      supabase
        .from("memories")
        .select("id, chapter_id")
        .eq("is_published", true),
      supabase
        .from("media")
        .select("id, chapter_id")
        .eq("is_published", true),
    ]);

  const list = (chapters ?? []) as Chapter[];
  const refs: StorageRef[] = [];

  for (const ch of list) {
    if (ch.cover_image) {
      refs.push({
        bucket: (ch.cover_bucket || "website-assets") as BucketName,
        path: ch.cover_image,
      });
    }
  }

  const signed = await signStorageUrls(refs);

  const memoryCounts = new Map<string, number>();
  for (const m of memories ?? []) {
    if (m.chapter_id) {
      memoryCounts.set(m.chapter_id, (memoryCounts.get(m.chapter_id) ?? 0) + 1);
    }
  }

  const mediaCounts = new Map<string, number>();
  for (const item of media ?? []) {
    if (item.chapter_id) {
      mediaCounts.set(
        item.chapter_id,
        (mediaCounts.get(item.chapter_id) ?? 0) + 1
      );
    }
  }

  return list.map((ch) => ({
    ...ch,
    cover_url: ch.cover_image
      ? signed.get(
          `${ch.cover_bucket || "website-assets"}:${ch.cover_image.replace(/^\/+/, "")}`
        ) ?? null
      : null,
    memory_count: memoryCounts.get(ch.id) ?? 0,
    media_count: mediaCounts.get(ch.id) ?? 0,
  }));
}

export async function getChapterBySlug(slug: string): Promise<{
  chapter: Chapter;
  memories: Memory[];
  media: MediaItem[];
  allChapters: Pick<Chapter, "id" | "slug" | "title" | "chapter_number" | "year">[];
} | null> {
  const supabase = await createClient();

  const { data: chapterRow } = await supabase
    .from("chapters")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!chapterRow) return null;
  const chapter = chapterRow as Chapter;

  const [{ data: memoryRows }, { data: mediaRows }, { data: allChapterRows }] =
    await Promise.all([
      supabase
        .from("memories")
        .select("*")
        .eq("chapter_id", chapter.id)
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("memory_date", { ascending: true }),
      supabase
        .from("media")
        .select("*")
        .eq("chapter_id", chapter.id)
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("chapters")
        .select("id, slug, title, chapter_number, year")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("chapter_number", { ascending: true }),
    ]);

  const memories = (memoryRows ?? []) as Memory[];
  const media = (mediaRows ?? []) as MediaItem[];

  const refs: StorageRef[] = [];
  if (chapter.cover_image) {
    refs.push({
      bucket: (chapter.cover_bucket || "website-assets") as BucketName,
      path: chapter.cover_image,
    });
  }
  for (const item of media) {
    refs.push({ bucket: item.bucket_name, path: item.file_path });
    if (item.thumbnail_path) {
      refs.push({ bucket: item.bucket_name, path: item.thumbnail_path });
    }
  }

  const signed = await signStorageUrls(refs);
  const signedMedia: MediaItem[] = media.map((item) => ({
    ...item,
    signed_url:
      signed.get(`${item.bucket_name}:${item.file_path.replace(/^\/+/, "")}`) ??
      null,
    thumbnail_url: item.thumbnail_path
      ? signed.get(
          `${item.bucket_name}:${item.thumbnail_path.replace(/^\/+/, "")}`
        ) ?? null
      : null,
  }));

  const mediaById = new Map(signedMedia.map((m) => [m.id, m]));
  const mediaByMemory = new Map<string, MediaItem[]>();
  for (const m of signedMedia) {
    if (m.memory_id) {
      const existing = mediaByMemory.get(m.memory_id) ?? [];
      existing.push(m);
      mediaByMemory.set(m.memory_id, existing);
    }
  }

  const enrichedMemories: Memory[] = memories.map((mem) => {
    const attached = mediaByMemory.get(mem.id) ?? [];
    const cover =
      (mem.cover_media_id ? mediaById.get(mem.cover_media_id) : undefined) ??
      attached[0];
    return {
      ...mem,
      cover_url: cover?.thumbnail_url || cover?.signed_url || null,
      cover_media_type: cover?.media_type ?? null,
      media: attached,
    };
  });

  return {
    chapter: {
      ...chapter,
      cover_url: chapter.cover_image
        ? signed.get(
            `${chapter.cover_bucket || "website-assets"}:${chapter.cover_image.replace(/^\/+/, "")}`
          ) ?? null
        : null,
      memory_count: enrichedMemories.length,
      media_count: signedMedia.length,
    },
    memories: enrichedMemories,
    media: signedMedia,
    allChapters: (allChapterRows ?? []) as Pick<
      Chapter,
      "id" | "slug" | "title" | "chapter_number" | "year"
    >[],
  };
}

export async function getPublishedMemories(options?: {
  specialOnly?: boolean;
  limit?: number;
}): Promise<Memory[]> {
  const supabase = await createClient();
  let query = supabase
    .from("memories")
    .select(
      "*, chapter:chapters(id, title, slug, chapter_number, year)"
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("memory_date", { ascending: false });

  if (options?.specialOnly) {
    query = query.eq("is_special", true);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data: memoryRows } = await query;
  const memories = (memoryRows ?? []) as Memory[];
  if (memories.length === 0) return [];

  const memoryIds = memories.map((m) => m.id);
  const { data: mediaRows } = await supabase
    .from("media")
    .select("*")
    .in("memory_id", memoryIds)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  const mediaList = (mediaRows ?? []) as MediaItem[];
  const refs: StorageRef[] = [];
  for (const item of mediaList) {
    refs.push({ bucket: item.bucket_name, path: item.file_path });
    if (item.thumbnail_path) {
      refs.push({ bucket: item.bucket_name, path: item.thumbnail_path });
    }
  }

  const signed = await signStorageUrls(refs);
  const signedMedia: MediaItem[] = mediaList.map((item) => ({
    ...item,
    signed_url:
      signed.get(`${item.bucket_name}:${item.file_path.replace(/^\/+/, "")}`) ??
      null,
    thumbnail_url: item.thumbnail_path
      ? signed.get(
          `${item.bucket_name}:${item.thumbnail_path.replace(/^\/+/, "")}`
        ) ?? null
      : null,
  }));

  const mediaById = new Map(signedMedia.map((m) => [m.id, m]));
  const mediaByMemory = new Map<string, MediaItem[]>();
  for (const item of signedMedia) {
    if (item.memory_id) {
      const arr = mediaByMemory.get(item.memory_id) ?? [];
      arr.push(item);
      mediaByMemory.set(item.memory_id, arr);
    }
  }

  return memories.map((mem) => {
    const attached = mediaByMemory.get(mem.id) ?? [];
    const cover =
      (mem.cover_media_id ? mediaById.get(mem.cover_media_id) : undefined) ??
      attached[0];
    return {
      ...mem,
      cover_url: cover?.thumbnail_url || cover?.signed_url || null,
      cover_media_type: cover?.media_type ?? null,
      media: attached,
    };
  });
}

export async function getMemoryBySlug(slug: string): Promise<Memory | null> {
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("memories")
    .select("*, chapter:chapters(id, title, slug, chapter_number, year)")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!row) return null;
  const memory = row as Memory;

  const { data: mediaRows } = await supabase
    .from("media")
    .select("*")
    .eq("memory_id", memory.id)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const mediaList = (mediaRows ?? []) as MediaItem[];
  const refs: StorageRef[] = [];
  for (const item of mediaList) {
    refs.push({ bucket: item.bucket_name, path: item.file_path });
    if (item.thumbnail_path) {
      refs.push({ bucket: item.bucket_name, path: item.thumbnail_path });
    }
  }

  const signed = await signStorageUrls(refs);
  const signedMedia: MediaItem[] = mediaList.map((item) => ({
    ...item,
    signed_url:
      signed.get(`${item.bucket_name}:${item.file_path.replace(/^\/+/, "")}`) ??
      null,
    thumbnail_url: item.thumbnail_path
      ? signed.get(
          `${item.bucket_name}:${item.thumbnail_path.replace(/^\/+/, "")}`
        ) ?? null
      : null,
  }));

  const cover =
    signedMedia.find((m) => m.id === memory.cover_media_id) ?? signedMedia[0];

  return {
    ...memory,
    cover_url: cover?.thumbnail_url || cover?.signed_url || null,
    cover_media_type: cover?.media_type ?? null,
    media: signedMedia,
  };
}

export async function getPublishedMedia(limit?: number): Promise<MediaItem[]> {
  const supabase = await createClient();
  let query = supabase
    .from("media")
    .select(
      "*, chapter:chapters(id, title, slug, year), memory:memories(id, title, slug)"
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("taken_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data } = await query;
  const list = (data ?? []) as MediaItem[];
  if (list.length === 0) return [];

  const refs: StorageRef[] = [];
  for (const item of list) {
    refs.push({ bucket: item.bucket_name, path: item.file_path });
    if (item.thumbnail_path) {
      refs.push({ bucket: item.bucket_name, path: item.thumbnail_path });
    }
  }

  const signed = await signStorageUrls(refs);
  return list.map((item) => ({
    ...item,
    signed_url:
      signed.get(`${item.bucket_name}:${item.file_path.replace(/^\/+/, "")}`) ??
      null,
    thumbnail_url: item.thumbnail_path
      ? signed.get(
          `${item.bucket_name}:${item.thumbnail_path.replace(/^\/+/, "")}`
        ) ?? null
      : null,
  }));
}

export async function getMemoryCategories(): Promise<MemoryCategory[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("memory_categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  return (data ?? []) as MemoryCategory[];
}

export async function getPublishedLoveLetters(): Promise<LoveLetter[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("love_letters")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("published_at", { ascending: false, nullsFirst: false });
  return (data ?? []) as LoveLetter[];
}

export const getActiveMusicTracks = cache(async (): Promise<MusicTrack[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("music_tracks")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const tracks = (data ?? []) as MusicTrack[];
  if (tracks.length === 0) return [];

  const refs: StorageRef[] = tracks.map((t) => ({
    bucket: "background-music",
    path: t.file_path,
  }));
  const signed = await signStorageUrls(refs);

  return tracks.map((t) => ({
    ...t,
    signed_url:
      signed.get(`background-music:${t.file_path.replace(/^\/+/, "")}`) ?? null,
  }));
});

export async function getPublicStatsCounts() {
  const supabase = await createClient();
  const [
    { count: chaptersCount },
    { count: memoriesCount },
    { count: photosCount },
    { count: videosCount },
  ] = await Promise.all([
    supabase
      .from("chapters")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase
      .from("memories")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase
      .from("media")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .eq("media_type", "image"),
    supabase
      .from("media")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .eq("media_type", "video"),
  ]);

  return {
    chaptersCount: chaptersCount ?? 0,
    memoriesCount: memoriesCount ?? 0,
    photosCount: photosCount ?? 0,
    videosCount: videosCount ?? 0,
  };
}
