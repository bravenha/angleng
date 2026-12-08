import type { ReactNode } from "react";
import { getActiveMusicTracks, getSiteConfig } from "@/lib/supabase/queries";
import { PublicSiteShell } from "@/components/layout/PublicSiteShell";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [config, tracks] = await Promise.all([
    getSiteConfig(),
    getActiveMusicTracks(),
  ]);

  return (
    <PublicSiteShell config={config} tracks={tracks}>
      {children}
    </PublicSiteShell>
  );
}
