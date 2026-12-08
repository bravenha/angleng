import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseKey, getSupabaseUrl } from "@/lib/utils";

export function createClient() {
  return createBrowserClient(getSupabaseUrl(), getPublicSupabaseKey());
}
