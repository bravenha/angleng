export type BucketName =
  | "memories-images"
  | "memories-videos"
  | "website-assets"
  | "background-music";

export interface GeneralSettings {
  site_title: string;
  tagline: string;
  partner_one: string;
  partner_two: string;
  anniversary_date: string;
  duration_label: string;
  seo_description: string;
}

export interface OpeningSettings {
  headline: string;
  cta_label: string;
  background_path: string | null;
  background_type: "image" | "video";
  background_bucket: BucketName;
  show_particles: boolean;
}

export interface ClosingSettings {
  headline: string;
  personal_message: string;
  background_path: string | null;
  background_type: "image" | "video";
  background_bucket: BucketName;
  relive_label: string;
  home_label: string;
}

export interface StatsSettings {
  years_override: number | null;
  days_override: number | null;
  auto_calculate_time: boolean;
  combined_media_base: number | null;
  include_uploaded_in_combined: boolean;
  trips_label: string | null;
  memories_label: string | null;
}

export interface EasterEggSettings {
  enabled: boolean;
  phrases: string[];
  secret_note_title: string;
  secret_note_body: string;
}

export interface VisitorGateSettings {
  enabled: boolean;
  title: string;
  subtitle: string;
  hint: string;
}

export interface ThemeSettings {
  accent: string;
  autoplay_music_after_interaction: boolean;
}

export interface SiteConfig {
  general: GeneralSettings;
  opening: OpeningSettings;
  closing: ClosingSettings;
  stats: StatsSettings;
  easter_eggs: EasterEggSettings;
  visitor_gate: VisitorGateSettings;
  theme: ThemeSettings;
  openingBackgroundUrl: string | null;
  closingBackgroundUrl: string | null;
}

export interface Chapter {
  id: string;
  slug: string;
  chapter_number: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  year: string;
  period_start: string | null;
  period_end: string | null;
  cover_image: string | null;
  cover_bucket: BucketName;
  personal_note: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  cover_url?: string | null;
  memory_count?: number;
  media_count?: number;
}

export interface MemoryCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface Memory {
  id: string;
  chapter_id: string | null;
  slug: string;
  title: string;
  description: string | null;
  memory_date: string | null;
  location: string | null;
  category: string | null;
  is_special: boolean;
  cover_media_id: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  cover_url?: string | null;
  cover_media_type?: "image" | "video" | null;
  chapter?: Pick<Chapter, "id" | "title" | "slug" | "chapter_number" | "year"> | null;
  media?: MediaItem[];
}

export interface MediaItem {
  id: string;
  memory_id: string | null;
  chapter_id: string | null;
  bucket_name: "memories-images" | "memories-videos" | "website-assets";
  file_name: string;
  file_path: string;
  thumbnail_path: string | null;
  media_type: "image" | "video";
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  caption: string | null;
  description: string | null;
  location: string | null;
  category: string | null;
  taken_at: string | null;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  signed_url?: string | null;
  thumbnail_url?: string | null;
  chapter?: Pick<Chapter, "id" | "title" | "slug" | "year"> | null;
  memory?: Pick<Memory, "id" | "title" | "slug"> | null;
}

export interface LoveLetter {
  id: string;
  title: string;
  salutation: string | null;
  content: string;
  signature: string;
  published_at: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string | null;
  file_path: string;
  mime_type: string | null;
  file_size: number;
  duration_seconds: number | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  signed_url?: string | null;
}
