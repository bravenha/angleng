# 4 Years of Us — Interactive Digital Love Story

> *Four Years, Countless Memories, One Beautiful Story.*

An exclusive, cinematic anniversary web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase (Postgres, Auth, Private Storage, RLS)**, and deployed on **Vercel**.

---

## Features

### Public Storytelling Experience
- **Opening Curtain (`/`)**: Fullscreen cinematic opening with admin-configurable photo or video backdrop, slow Ken Burns zoom, subtle floating light particles, couple names, and smooth transition into the story.
- **Our Journey (`/chapters`, `/chapters/[slug]`)**: Scroll-driven evolving vertical timeline across all chapters with cover visuals, period dates, chapter personal notes, stories, media galleries, and next/previous chapter navigation.
- **Memory Gallery (`/gallery`)**: Digital scrapbook with Masonry & Editorial Grid layouts, filters by Year, Chapter, Photos/Videos, and Category, plus a fullscreen Lightbox and mobile-friendly Video Modal Player.
- **Special Moments (`/memories`, `/memories/[slug]`)**: Dynamic category-filtered milestones with full stories and supporting photo/video galleries.
- **Our Numbers**: Animated viewport counters driven by relationship dates, live archived media, and configurable baseline numbers.
- **A Letter For You (`/letter`)**: Interactive wax-sealed envelope animation, paper stationery surface, progressive typing reveal, handwritten signature, and "Read Again" replay.
- **Final Chapter — To Be Continued**: Atmospheric closing section with personal message and quick return actions.
- **Background Music Player & Hidden Easter Eggs**: Optional floating soundtrack player with progress & volume controls, plus subtle configurable hidden whispers.
- **Optional Private Visitor Password Gate (`/unlock`)**: Server-side salted `scrypt` verification with HttpOnly HMAC-signed session cookies.

### Admin CMS (`/admin`)
- Protected by **Supabase Auth** + database RBAC allowlist (`private.admin_users`). No public registration.
- **Overview Dashboard**: Live counts of chapters, memories, photos, videos, total storage usage, and recent uploads.
- **Chapters, Memories & Categories CRUD**: Publish/unpublish, reorder, assign covers, manage dynamic categories.
- **Media Library**: Drag-and-drop multi-file upload directly to private Supabase Storage (`memories-images`, `memories-videos`), automatic client-side video poster thumbnail capture, edit metadata, replace files, and synchronized Storage + DB deletion.
- **Love Letter Editor**: Live stationery preview with publish scheduling.
- **Website Settings**: Manage couple names, anniversary date, opening/closing backdrops, statistics, background music tracks (`background-music`), easter eggs, and the Visitor Password Gate.

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development:

| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Modern Supabase publishable key (`sb_publishable_...`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Legacy Supabase anon key (fallback if publishable key omitted) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Required for Visitor Password Gate verification and optimal server-side signed URLs (auto-injected by Supabase–Vercel integration) |
| `VISITOR_GATE_SECRET` | Server-only | Random 32+ character secret used to sign HttpOnly Visitor Gate session cookies |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL |

> **Security:** Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, or `VISITOR_GATE_SECRET` with `NEXT_PUBLIC_`.

---

## First-Time Admin Setup

1. Open **Supabase Dashboard → Authentication → Users → Add User**.
2. Create the authorized admin account (`bravenhandoko45@gmail.com`) with your chosen password and keep **Auto Confirm User** checked.
3. Visit `/admin/login` on your deployed Vercel domain (or `http://localhost:3000/admin/login`) and sign in.
4. In **Vercel Project Settings → Environment Variables**, add `VISITOR_GATE_SECRET` (any random 32+ character string) before enabling the Visitor Password Gate.

---

## Local Development

```bash
npm install
npm run dev
```

Database schema migrations live in `supabase/migrations/`. A demo-only seed reference (never for production) is available in `supabase/seed.sql`.
