-- ============================================================================
-- DEMO / LOCAL DEVELOPMENT SEED ONLY
-- WARNING: Do NOT run this file in production. Production uses only real
-- content managed through the /admin dashboard.
-- ============================================================================

INSERT INTO public.memories (chapter_id, slug, title, description, memory_date, location, category, is_special, sort_order, is_published)
SELECT
  c.id,
  'demo-first-coffee-together',
  'Our Very First Coffee',
  'A quiet afternoon where hours passed like minutes and the beginning of everything quietly took shape.',
  '2022-06-14',
  'Jakarta',
  'First Date',
  true,
  1,
  true
FROM public.chapters c
WHERE c.slug = 'chapter-01-the-beginning'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.love_letters (title, salutation, content, signature, published_at, is_published, sort_order)
SELECT
  'Four Years of You & Me',
  'My Dearest Sani,',
  E'Four years ago, I had no idea how deeply one person could change the quiet rhythm of my days.\n\nThank you for every shared laugh, every late-night conversation, every mile we have walked side by side, and every small ordinary moment that became unforgettable simply because you were there.\n\nHere is to four years down, and forever still ahead of us.',
  'Forever yours, Braven',
  now(),
  true,
  1
WHERE NOT EXISTS (SELECT 1 FROM public.love_letters);
