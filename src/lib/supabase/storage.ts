import type { BucketName } from "@/types/database";
import { createAdminClient } from "./admin";
import { createClient } from "./server";

export interface StorageRef {
  bucket: BucketName;
  path: string;
}

const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

/**
 * Batch-signs private Supabase Storage paths grouped by bucket (1 call per bucket).
 * Uses service role on server when available; falls back to RLS-scoped server client.
 */
export async function signStorageUrls(
  refs: StorageRef[]
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (refs.length === 0) return result;

  const grouped = new Map<BucketName, Set<string>>();
  for (const ref of refs) {
    if (!ref.path) continue;
    if (ref.path.startsWith("http://") || ref.path.startsWith("https://")) {
      result.set(`${ref.bucket}:${ref.path}`, ref.path);
      continue;
    }
    const cleanPath = ref.path.replace(/^\/+/, "");
    if (!grouped.has(ref.bucket)) {
      grouped.set(ref.bucket, new Set());
    }
    grouped.get(ref.bucket)!.add(cleanPath);
  }

  if (grouped.size === 0) return result;

  const client = createAdminClient() ?? (await createClient());

  await Promise.all(
    Array.from(grouped.entries()).map(async ([bucket, pathSet]) => {
      const paths = Array.from(pathSet);
      try {
        const { data, error } = await client.storage
          .from(bucket)
          .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

        if (error || !data) return;

        for (const item of data) {
          if (item.path && item.signedUrl) {
            result.set(`${bucket}:${item.path}`, item.signedUrl);
          }
        }
      } catch {
        // Ignore individual signing errors so UI gracefully renders empty state
      }
    })
  );

  return result;
}

export async function signSingleUrl(
  bucket: BucketName,
  path: string | null | undefined
): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const cleanPath = path.replace(/^\/+/, "");
  const map = await signStorageUrls([{ bucket, path: cleanPath }]);
  return map.get(`${bucket}:${cleanPath}`) ?? null;
}
