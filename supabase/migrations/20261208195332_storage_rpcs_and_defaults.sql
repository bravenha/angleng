-- Create 4 structured private Supabase Storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('memories-images', 'memories-images', false, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']),
  ('memories-videos', 'memories-videos', false, 52428800, ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp']),
  ('website-assets', 'website-assets', false, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime']),
  ('background-music', 'background-music', false, 31457280, ARRAY['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/aac', 'audio/x-m4a'])
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "public_signed_url_storage_select" ON storage.objects;
DROP POLICY IF EXISTS "authenticated_storage_select" ON storage.objects;
DROP POLICY IF EXISTS "admin_storage_insert" ON storage.objects;
DROP POLICY IF EXISTS "admin_storage_update" ON storage.objects;
DROP POLICY IF EXISTS "admin_storage_delete" ON storage.objects;

CREATE POLICY "public_signed_url_storage_select"
  ON storage.objects FOR SELECT TO anon
  USING (
    bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music')
    AND (
      bucket_id = 'website-assets'
      OR (bucket_id = 'background-music' AND EXISTS (SELECT 1 FROM public.music_tracks mt WHERE mt.file_path = name AND mt.is_active = true))
      OR (
        bucket_id IN ('memories-images', 'memories-videos')
        AND (
          EXISTS (
            SELECT 1 FROM public.media m
            WHERE (m.file_path = name OR m.thumbnail_path = name)
              AND m.is_published = true
              AND (m.chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = m.chapter_id AND c.is_published = true))
              AND (m.memory_id IS NULL OR EXISTS (SELECT 1 FROM public.memories mem WHERE mem.id = m.memory_id AND mem.is_published = true))
          )
          OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.cover_image = name AND c.is_published = true)
        )
      )
    )
  );

CREATE POLICY "authenticated_storage_select"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music')
    AND (
      (SELECT private.is_admin())
      OR bucket_id = 'website-assets'
      OR (bucket_id = 'background-music' AND EXISTS (SELECT 1 FROM public.music_tracks mt WHERE mt.file_path = name AND mt.is_active = true))
      OR (
        bucket_id IN ('memories-images', 'memories-videos')
        AND (
          EXISTS (
            SELECT 1 FROM public.media m
            WHERE (m.file_path = name OR m.thumbnail_path = name)
              AND m.is_published = true
              AND (m.chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = m.chapter_id AND c.is_published = true))
              AND (m.memory_id IS NULL OR EXISTS (SELECT 1 FROM public.memories mem WHERE mem.id = m.memory_id AND mem.is_published = true))
          )
          OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.cover_image = name AND c.is_published = true)
        )
      )
    )
  );

CREATE POLICY "admin_storage_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin()));
CREATE POLICY "admin_storage_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin())) WITH CHECK (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin()));
CREATE POLICY "admin_storage_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin()));

-- Production baseline site_settings
INSERT INTO public.site_settings (key, value, is_public)
VALUES
  ('general', '{"site_title":"4 Years of Us","tagline":"Four Years, Countless Memories, One Beautiful Story.","partner_one":"Braven","partner_two":"Sani","anniversary_date":"2022-06-14","duration_label":"4 Years","seo_description":"A little place where our memories live forever — celebrating 4 years of Braven & Sani."}'::jsonb, true),
  ('opening', '{"headline":"A little place where our memories live forever.","cta_label":"Open Our Story","background_path":null,"background_type":"image","background_bucket":"website-assets","show_particles":true}'::jsonb, true),
  ('closing', '{"headline":"Four years down, forever to go.","personal_message":"ang, ang buka folder ang simpan sini di laptop ang, terus teken tombol view diatas terus show terus show hidden file, terus nanti ada file \"readme\" ang baca yah","background_path":null,"background_type":"image","background_bucket":"website-assets","relive_label":"Relive Our Memories","home_label":"Back to the Beginning"}'::jsonb, true),
  ('stats', '{"years_override":4,"days_override":1461,"auto_calculate_time":false,"combined_media_base":27395,"include_uploaded_in_combined":true,"trips_label":"Countless","memories_label":"Countless"}'::jsonb, true),
  ('easter_eggs', '{"enabled":true,"phrases":["teles ang","ang leng","mbulesang","mi","pa","moi","poi","ki","kiru"],"secret_note_title":"A Little Secret Just For You","secret_note_body":"Every nickname, every inside joke, every quiet laugh we share — they are my favorite language in the world."}'::jsonb, true),
  ('visitor_gate', '{"enabled":false,"title":"For Braven & Sani Only","subtitle":"Enter our private passcode to open the story.","hint":""}'::jsonb, true),
  ('theme', '{"accent":"#C99B9B","autoplay_music_after_interaction":false}'::jsonb, true)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.memory_categories (name, slug, description, sort_order)
VALUES
  ('First Date', 'first-date', 'Where everything quietly began.', 1),
  ('First Trip', 'first-trip', 'Miles traveled and horizons shared.', 2),
  ('First Anniversary', 'first-anniversary', 'Marking our very first year together.', 3),
  ('Favorite Memories', 'favorite-memories', 'Moments we always return to.', 4),
  ('Special Celebrations', 'special-celebrations', 'Birthdays, milestones, and nights to remember.', 5),
  ('Random Little Moments', 'random-little-moments', 'Unplanned days that meant everything.', 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.chapters (slug, chapter_number, title, subtitle, description, year, period_start, period_end, sort_order, is_published)
VALUES
  ('chapter-01-the-beginning', 1, 'The Beginning', 'Chapter 01', 'Where two paths quietly became one story.', '2022 — 2023', '2022-06-14', '2023-06-13', 1, true),
  ('chapter-02-growing-together', 2, 'Growing Together', 'Chapter 02', 'Learning each other''s rhythms, dreams, and quiet comforts.', '2023 — 2024', '2023-06-14', '2024-06-13', 2, true),
  ('chapter-03-more-than-memories', 3, 'More Than Memories', 'Chapter 03', 'Turning ordinary afternoons into the places we call home.', '2024 — 2025', '2024-06-14', '2025-06-13', 3, true),
  ('chapter-04-forever-in-progress', 4, 'Forever in Progress', 'Chapter 04', 'Four years written, and all the best chapters still ahead of us.', '2025 — 2026', '2025-06-14', '2026-06-14', 4, true)
ON CONFLICT (slug) DO NOTHING;
