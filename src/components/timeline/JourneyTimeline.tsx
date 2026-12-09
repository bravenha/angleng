"use client";

import type { Chapter } from "@/types/database";
import { ScrollTimeline } from "./ScrollTimeline";

export function JourneyTimeline({
  chapters,
  showHeader = true,
  showRail = false,
}: {
  chapters: Chapter[];
  showHeader?: boolean;
  showRail?: boolean;
}) {
  return (
    <ScrollTimeline
      chapters={chapters}
      showHeader={showHeader}
      showRail={showRail}
    />
  );
}
