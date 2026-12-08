import { verifyAdminSession } from "@/lib/supabase/queries";
import { signStorageUrls, type StorageRef } from "@/lib/supabase/storage";
import { ChaptersManager } from "@/components/admin/ChaptersManager";
import type { BucketName, Chapter } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminChaptersPage() {
  const { supabase } = await verifyAdminSession();
  const { data } = await supabase
    .from("chapters")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("chapter_number", { ascending: true });

  const chapters = (data ?? []) as Chapter[];
  const refs: StorageRef[] = chapters
    .filter((c) => c.cover_image)
    .map((c) => ({
      bucket: (c.cover_bucket || "website-assets") as BucketName,
      path: c.cover_image!,
    }));
  const signed = await signStorageUrls(refs);

  const enriched = chapters.map((c) => ({
    ...c,
    cover_url: c.cover_image
      ? signed.get(
          `${c.cover_bucket || "website-assets"}:${c.cover_image.replace(/^\/+/, "")}`
        ) ?? null
      : null,
  }));

  return <ChaptersManager initialChapters={enriched} />;
}
