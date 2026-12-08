import { verifyAdminSession } from "@/lib/supabase/queries";
import { signStorageUrls, type StorageRef } from "@/lib/supabase/storage";
import { MemoriesManager } from "@/components/admin/MemoriesManager";
import type { Chapter, MediaItem, Memory, MemoryCategory } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMemoriesPage() {
  const { supabase } = await verifyAdminSession();

  const [
    { data: memories },
    { data: chapters },
    { data: categories },
    { data: mediaRows },
  ] = await Promise.all([
    supabase
      .from("memories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("chapters")
      .select("id, title, year")
      .order("sort_order", { ascending: true }),
    supabase
      .from("memory_categories")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("media")
      .select("id, bucket_name, file_name, file_path, thumbnail_path, caption, media_type")
      .order("created_at", { ascending: false })
      .limit(120),
  ]);

  const mediaList = (mediaRows ?? []) as Pick<
    MediaItem,
    "id" | "bucket_name" | "file_name" | "file_path" | "thumbnail_path" | "caption" | "media_type"
  >[];
  const refs: StorageRef[] = [];
  for (const item of mediaList) {
    refs.push({ bucket: item.bucket_name, path: item.file_path });
    if (item.thumbnail_path) {
      refs.push({ bucket: item.bucket_name, path: item.thumbnail_path });
    }
  }
  const signed = await signStorageUrls(refs);

  const enrichedMedia = mediaList.map((m) => ({
    ...m,
    signed_url:
      signed.get(`${m.bucket_name}:${m.file_path.replace(/^\/+/, "")}`) ?? null,
    thumbnail_url: m.thumbnail_path
      ? signed.get(
          `${m.bucket_name}:${m.thumbnail_path.replace(/^\/+/, "")}`
        ) ?? null
      : null,
  }));

  return (
    <MemoriesManager
      initialMemories={(memories ?? []) as Memory[]}
      chapters={(chapters ?? []) as Pick<Chapter, "id" | "title" | "year">[]}
      initialCategories={(categories ?? []) as MemoryCategory[]}
      mediaOptions={enrichedMedia}
    />
  );
}
