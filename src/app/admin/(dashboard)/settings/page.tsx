import { getSiteConfig, verifyAdminSession } from "@/lib/supabase/queries";
import { SettingsManager } from "@/components/admin/SettingsManager";
import type { MusicTrack } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [{ supabase }, config] = await Promise.all([
    verifyAdminSession(),
    getSiteConfig(),
  ]);

  const [{ data: tracks }, { data: hashRow }] = await Promise.all([
    supabase
      .from("music_tracks")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("site_settings")
      .select("key")
      .eq("key", "visitor_gate_password_hash")
      .maybeSingle(),
  ]);

  return (
    <SettingsManager
      initialConfig={config}
      initialTracks={(tracks ?? []) as MusicTrack[]}
      hasPasscodeSet={Boolean(hashRow)}
    />
  );
}
