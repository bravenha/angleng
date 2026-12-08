-- ============================================================================
-- 4 Years of Us — Complete Relational Schema, RLS, Storage Buckets & Defaults
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Private schema for internal RBAC & security helpers
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE TABLE IF NOT EXISTS private.admin_users (
  email TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE private.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "deny_all_admin_users" ON private.admin_users;
CREATE POLICY "deny_all_admin_users"
  ON private.admin_users FOR ALL TO anon, authenticated
  USING (false)
  WITH CHECK (false);

INSERT INTO private.admin_users (email)
VALUES ('bravenhandoko45@gmail.com')
ON CONFLICT (email) DO NOTHING;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    INNER JOIN private.admin_users a
      ON lower(u.email) = lower(a.email)
    WHERE u.id = (SELECT auth.uid())
      AND u.email_confirmed_at IS NOT NULL
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. site_settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. chapters
CREATE TABLE IF NOT EXISTS public.chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  chapter_number INT NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  year TEXT NOT NULL DEFAULT '',
  period_start DATE,
  period_end DATE,
  cover_image TEXT,
  cover_bucket TEXT NOT NULL DEFAULT 'website-assets',
  personal_note TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. memory_categories
CREATE TABLE IF NOT EXISTS public.memory_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. memories
CREATE TABLE IF NOT EXISTS public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  memory_date DATE,
  location TEXT,
  category TEXT,
  is_special BOOLEAN NOT NULL DEFAULT false,
  cover_media_id UUID,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. media
CREATE TABLE IF NOT EXISTS public.media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_id UUID REFERENCES public.memories(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  bucket_name TEXT NOT NULL DEFAULT 'memories-images' CHECK (bucket_name IN ('memories-images', 'memories-videos', 'website-assets')),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  thumbnail_path TEXT,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  width INT,
  height INT,
  duration_seconds NUMERIC,
  caption TEXT,
  description TEXT,
  location TEXT,
  category TEXT,
  taken_at DATE,
  sort_order INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.memories
  DROP CONSTRAINT IF EXISTS memories_cover_media_id_fkey;
ALTER TABLE public.memories
  ADD CONSTRAINT memories_cover_media_id_fkey
  FOREIGN KEY (cover_media_id) REFERENCES public.media(id) ON DELETE SET NULL;

-- 6. love_letters
CREATE TABLE IF NOT EXISTS public.love_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  salutation TEXT,
  content TEXT NOT NULL,
  signature TEXT NOT NULL DEFAULT '',
  published_at TIMESTAMPTZ,
  is_published BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. music_tracks
CREATE TABLE IF NOT EXISTS public.music_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT,
  file_path TEXT NOT NULL,
  mime_type TEXT,
  file_size BIGINT NOT NULL DEFAULT 0,
  duration_seconds NUMERIC,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_chapters_published_order ON public.chapters (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_memories_chapter_id ON public.memories (chapter_id);
CREATE INDEX IF NOT EXISTS idx_memories_cover_media_id ON public.memories (cover_media_id);
CREATE INDEX IF NOT EXISTS idx_memories_published_order ON public.memories (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_memories_special ON public.memories (is_published, is_special, sort_order);
CREATE INDEX IF NOT EXISTS idx_memories_category ON public.memories (category);
CREATE INDEX IF NOT EXISTS idx_media_memory_id ON public.media (memory_id);
CREATE INDEX IF NOT EXISTS idx_media_chapter_id ON public.media (chapter_id);
CREATE INDEX IF NOT EXISTS idx_media_published_type_order ON public.media (is_published, media_type, sort_order);
CREATE INDEX IF NOT EXISTS idx_media_taken_at ON public.media (taken_at);
CREATE INDEX IF NOT EXISTS idx_love_letters_published_order ON public.love_letters (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_music_tracks_active_order ON public.music_tracks (is_active, sort_order);

-- Triggers
CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_chapters_updated_at BEFORE UPDATE ON public.chapters FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_memories_updated_at BEFORE UPDATE ON public.memories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_media_updated_at BEFORE UPDATE ON public.media FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_love_letters_updated_at BEFORE UPDATE ON public.love_letters FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_music_tracks_updated_at BEFORE UPDATE ON public.music_tracks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.love_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.music_tracks ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.site_settings, public.chapters, public.memory_categories, public.memories, public.media, public.love_letters, public.music_tracks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings, public.chapters, public.memory_categories, public.memories, public.media, public.love_letters, public.music_tracks TO authenticated;

-- RLS Policies
CREATE POLICY "anon_select_public_site_settings" ON public.site_settings FOR SELECT TO anon USING (is_public = true);
CREATE POLICY "authenticated_select_site_settings" ON public.site_settings FOR SELECT TO authenticated USING ((SELECT private.is_admin()) OR is_public = true);
CREATE POLICY "admin_insert_site_settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_update_site_settings" ON public.site_settings FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_delete_site_settings" ON public.site_settings FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

CREATE POLICY "anon_select_published_chapters" ON public.chapters FOR SELECT TO anon USING (is_published = true);
CREATE POLICY "authenticated_select_chapters" ON public.chapters FOR SELECT TO authenticated USING ((SELECT private.is_admin()) OR is_published = true);
CREATE POLICY "admin_insert_chapters" ON public.chapters FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_update_chapters" ON public.chapters FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_delete_chapters" ON public.chapters FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

CREATE POLICY "anon_select_memory_categories" ON public.memory_categories FOR SELECT TO anon USING (true);
CREATE POLICY "authenticated_select_memory_categories" ON public.memory_categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin_insert_memory_categories" ON public.memory_categories FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_update_memory_categories" ON public.memory_categories FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_delete_memory_categories" ON public.memory_categories FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

CREATE POLICY "anon_select_published_memories" ON public.memories FOR SELECT TO anon USING (is_published = true AND (chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = chapter_id AND c.is_published = true)));
CREATE POLICY "authenticated_select_memories" ON public.memories FOR SELECT TO authenticated USING ((SELECT private.is_admin()) OR (is_published = true AND (chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = chapter_id AND c.is_published = true))));
CREATE POLICY "admin_insert_memories" ON public.memories FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_update_memories" ON public.memories FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_delete_memories" ON public.memories FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

CREATE POLICY "anon_select_published_media" ON public.media FOR SELECT TO anon USING (is_published = true AND (chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = chapter_id AND c.is_published = true)) AND (memory_id IS NULL OR EXISTS (SELECT 1 FROM public.memories m WHERE m.id = memory_id AND m.is_published = true)));
CREATE POLICY "authenticated_select_media" ON public.media FOR SELECT TO authenticated USING ((SELECT private.is_admin()) OR (is_published = true AND (chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = chapter_id AND c.is_published = true)) AND (memory_id IS NULL OR EXISTS (SELECT 1 FROM public.memories m WHERE m.id = memory_id AND m.is_published = true))));
CREATE POLICY "admin_insert_media" ON public.media FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_update_media" ON public.media FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_delete_media" ON public.media FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

CREATE POLICY "anon_select_published_love_letters" ON public.love_letters FOR SELECT TO anon USING (is_published = true);
CREATE POLICY "authenticated_select_love_letters" ON public.love_letters FOR SELECT TO authenticated USING ((SELECT private.is_admin()) OR is_published = true);
CREATE POLICY "admin_insert_love_letters" ON public.love_letters FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_update_love_letters" ON public.love_letters FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_delete_love_letters" ON public.love_letters FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

CREATE POLICY "anon_select_active_music_tracks" ON public.music_tracks FOR SELECT TO anon USING (is_active = true);
CREATE POLICY "authenticated_select_music_tracks" ON public.music_tracks FOR SELECT TO authenticated USING ((SELECT private.is_admin()) OR is_active = true);
CREATE POLICY "admin_insert_music_tracks" ON public.music_tracks FOR INSERT TO authenticated WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_update_music_tracks" ON public.music_tracks FOR UPDATE TO authenticated USING ((SELECT private.is_admin())) WITH CHECK ((SELECT private.is_admin()));
CREATE POLICY "admin_delete_music_tracks" ON public.music_tracks FOR DELETE TO authenticated USING ((SELECT private.is_admin()));

-- RPCs (SECURITY INVOKER in public, SECURITY DEFINER restricted to service_role in private)
CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$ SELECT private.is_admin(); $$;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.set_visitor_gate_password(new_password TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin access required';
  END IF;
  IF new_password IS NULL OR length(trim(new_password)) = 0 THEN
    DELETE FROM public.site_settings WHERE key = 'visitor_gate_password_hash';
    RETURN true;
  END IF;
  INSERT INTO public.site_settings (key, value, is_public)
  VALUES ('visitor_gate_password_hash', jsonb_build_object('hash', extensions.crypt(new_password, extensions.gen_salt('bf', 10)), 'updated_at', now()), false)
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, is_public = false, updated_at = now();
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.set_visitor_gate_password(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_visitor_gate_password(TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION private.verify_visitor_gate_password(candidate TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE stored_hash TEXT;
BEGIN
  IF candidate IS NULL OR length(candidate) = 0 THEN RETURN false; END IF;
  SELECT value ->> 'hash' INTO stored_hash FROM public.site_settings WHERE key = 'visitor_gate_password_hash' LIMIT 1;
  IF stored_hash IS NULL OR length(stored_hash) = 0 THEN RETURN false; END IF;
  RETURN extensions.crypt(candidate, stored_hash) = stored_hash;
END;
$$;
REVOKE ALL ON FUNCTION private.verify_visitor_gate_password(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.verify_visitor_gate_password(TEXT) TO service_role;

-- Storage Buckets (private with MIME & size restrictions)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('memories-images', 'memories-images', false, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']),
  ('memories-videos', 'memories-videos', false, 52428800, ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp']),
  ('website-assets', 'website-assets', false, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime']),
  ('background-music', 'background-music', false, 31457280, ARRAY['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/aac', 'audio/x-m4a'])
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "public_signed_url_storage_select" ON storage.objects FOR SELECT TO anon USING (
  bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music')
  AND (
    bucket_id = 'website-assets'
    OR (bucket_id = 'background-music' AND EXISTS (SELECT 1 FROM public.music_tracks mt WHERE mt.file_path = name AND mt.is_active = true))
    OR (bucket_id IN ('memories-images', 'memories-videos') AND (
      EXISTS (SELECT 1 FROM public.media m WHERE (m.file_path = name OR m.thumbnail_path = name) AND m.is_published = true AND (m.chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = m.chapter_id AND c.is_published = true)) AND (m.memory_id IS NULL OR EXISTS (SELECT 1 FROM public.memories mem WHERE mem.id = m.memory_id AND mem.is_published = true)))
      OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.cover_image = name AND c.is_published = true)
    ))
  )
);

CREATE POLICY "authenticated_storage_select" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music')
  AND (
    (SELECT private.is_admin())
    OR bucket_id = 'website-assets'
    OR (bucket_id = 'background-music' AND EXISTS (SELECT 1 FROM public.music_tracks mt WHERE mt.file_path = name AND mt.is_active = true))
    OR (bucket_id IN ('memories-images', 'memories-videos') AND (
      EXISTS (SELECT 1 FROM public.media m WHERE (m.file_path = name OR m.thumbnail_path = name) AND m.is_published = true AND (m.chapter_id IS NULL OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.id = m.chapter_id AND c.is_published = true)) AND (m.memory_id IS NULL OR EXISTS (SELECT 1 FROM public.memories mem WHERE mem.id = m.memory_id AND mem.is_published = true)))
      OR EXISTS (SELECT 1 FROM public.chapters c WHERE c.cover_image = name AND c.is_published = true)
    ))
  )
);

CREATE POLICY "admin_storage_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin()));
CREATE POLICY "admin_storage_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin())) WITH CHECK (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin()));
CREATE POLICY "admin_storage_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id IN ('memories-images', 'memories-videos', 'website-assets', 'background-music') AND (SELECT private.is_admin()));
