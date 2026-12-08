import { z } from "zod";

export const chapterSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  subtitle: z.string().trim().max(120).optional().nullable(),
  slug: z.string().trim().max(160).optional(),
  chapter_number: z.coerce.number().int().min(1).max(99).default(1),
  description: z.string().trim().max(2000).optional().nullable(),
  year: z.string().trim().max(60).default(""),
  period_start: z.string().optional().nullable(),
  period_end: z.string().optional().nullable(),
  cover_image: z.string().optional().nullable(),
  cover_bucket: z
    .enum(["memories-images", "memories-videos", "website-assets"])
    .default("website-assets"),
  personal_note: z.string().trim().max(2000).optional().nullable(),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(false),
});

export const memorySchema = z.object({
  title: z.string().trim().min(1, "Memory title is required").max(180),
  slug: z.string().trim().max(180).optional(),
  chapter_id: z.string().uuid().optional().nullable().or(z.literal("")),
  description: z.string().trim().max(8000).optional().nullable(),
  memory_date: z.string().optional().nullable(),
  location: z.string().trim().max(180).optional().nullable(),
  category: z.string().trim().max(100).optional().nullable(),
  is_special: z.boolean().default(false),
  cover_media_id: z.string().uuid().optional().nullable().or(z.literal("")),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(false),
});

export const loveLetterSchema = z.object({
  title: z.string().trim().min(1, "Letter title is required").max(200),
  salutation: z.string().trim().max(160).optional().nullable(),
  content: z.string().trim().min(1, "Letter content is required").max(30000),
  signature: z.string().trim().max(160).default(""),
  published_at: z.string().optional().nullable(),
  is_published: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
});

export const visitorGateVerifySchema = z.object({
  password: z.string().min(1, "Please enter the passcode").max(128),
});
