import { verifyAdminSession } from "@/lib/supabase/queries";
import { signStorageUrls, type StorageRef } from "@/lib/supabase/storage";
import { MediaManager } from "@/components/admin/MediaManager";
import type {
  Chapter,
  MediaItem,
  Memory,
  MemoryCategory,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const { supabase } = await verifyAdminSession();

  const [
    { data: mediaRows },
    { data: chapters },
    { data: memories },
    { data: categories },
  ] = await Promise.all([
    supabase
      .from("media")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("chapters")
      .select("id, title, year")
      .order("sort_order", { ascending: true }),
    supabase
      .from("memories")
      .select("id, title, chapter_id")
      .order("created_at", { ascending: false }),
    supabase
      .from("memory_categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  const list = (mediaRows ?? []) as MediaItem[];
  const refs: StorageRef[] = [];
  for (const item of list) {
    refs.push({ bucket: item.bucket_name, path: item.file_path });
    if (item.thumbnail_path) {
      refs.push({ bucket: item.bucket_name, path: item.thumbnail_path });
    }
  }
  const signed = await signStorageUrls(refs);

  const enriched = list.map((item) => ({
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

  return (
    <MediaManager
      initialMedia={enriched}
      chapters={(chapters ?? []) as Pick<Chapter, "id" | "title" | "year">[]}
      memories={(memories ?? []) as Pick<Memory, "id" | "title" | "chapter_id">[]}
      categories={(categories ?? []) as MemoryCategory[]}
    />
  );
}
