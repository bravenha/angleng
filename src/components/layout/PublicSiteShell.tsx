"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import type { MusicTrack, SiteConfig } from "@/types/database";
import { ReadingProgress } from "@/components/navigation/ReadingProgress";
import { EasterEggProvider } from "@/components/animations/EasterEggProvider";
import { MusicPlayerProvider } from "@/components/player/MusicPlayer";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function PublicSiteShell({
  config,
  tracks,
  hideChrome = false,
  children,
}: {
  config: SiteConfig;
  tracks: MusicTrack[];
  hideChrome?: boolean;
  children: ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <EasterEggProvider config={config.easter_eggs}>
        <MusicPlayerProvider
          tracks={tracks}
          autoplayAfterInteraction={config.theme.autoplay_music_after_interaction}
        >
          {!hideChrome && <ReadingProgress />}
          {!hideChrome && <Navbar general={config.general} />}
          <main className="min-h-screen">{children}</main>
          {!hideChrome && <Footer general={config.general} />}
        </MusicPlayerProvider>
      </EasterEggProvider>
    </MotionConfig>
  );
}
