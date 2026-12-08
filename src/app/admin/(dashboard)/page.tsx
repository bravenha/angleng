import Link from "next/link";
import {
  BookOpen,
  Heart,
  Image as ImageIcon,
  Film,
  HardDrive,
  Upload,
  Feather,
  Settings,
} from "lucide-react";
import { verifyAdminSession } from "@/lib/supabase/queries";
import { signStorageUrls, type StorageRef } from "@/lib/supabase/storage";
import { formatBytes, formatShortDate } from "@/lib/utils";
import type { MediaItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const { supabase } = await verifyAdminSession();

  const [
    { data: chapters },
    { data: memories },
    { data: mediaRows },
    { data: musicRows },
    { count: lettersCount },
  ] = await Promise.all([
    supabase.from("chapters").select("id, is_published"),
    supabase.from("memories").select("id, is_published"),
    supabase
      .from("media")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("music_tracks").select("id, file_size"),
    supabase.from("love_letters").select("id", { count: "exact", head: true }),
  ]);

  const allMedia = (mediaRows ?? []) as MediaItem[];
  const photosCount = allMedia.filter((m) => m.media_type === "image").length;
  const videosCount = allMedia.filter((m) => m.media_type === "video").length;
  const totalStorageBytes =
    allMedia.reduce((acc, m) => acc + (Number(m.file_size) || 0), 0) +
    (musicRows ?? []).reduce((acc, t) => acc + (Number(t.file_size) || 0), 0);

  const recentUploads = allMedia.slice(0, 6);
  const refs: StorageRef[] = [];
  for (const item of recentUploads) {
    refs.push({ bucket: item.bucket_name, path: item.file_path });
    if (item.thumbnail_path) {
      refs.push({ bucket: item.bucket_name, path: item.thumbnail_path });
    }
  }
  const signed = await signStorageUrls(refs);

  const stats = [
    {
      label: "Total Chapters",
      value: chapters?.length ?? 0,
      sub: `${(chapters ?? []).filter((c) => c.is_published).length} published`,
      icon: BookOpen,
      href: "/admin/chapters",
    },
    {
      label: "Total Memories",
      value: memories?.length ?? 0,
      sub: `${(memories ?? []).filter((m) => m.is_published).length} published`,
      icon: Heart,
      href: "/admin/memories",
    },
    {
      label: "Total Photos",
      value: photosCount,
      sub: "In Supabase Storage",
      icon: ImageIcon,
      href: "/admin/media",
    },
    {
      label: "Total Videos",
      value: videosCount,
      sub: "In Supabase Storage",
      icon: Film,
      href: "/admin/media",
    },
    {
      label: "Storage Used",
      value: formatBytes(totalStorageBytes),
      sub: `${allMedia.length + (musicRows?.length ?? 0)} stored files`,
      icon: HardDrive,
      href: "/admin/media",
    },
    {
      label: "Love Letters",
      value: lettersCount ?? 0,
      sub: "Editable anytime",
      icon: Feather,
      href: "/admin/letters",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
            Dashboard Overview
          </p>
          <h1 className="mt-1 font-serif text-4xl font-light text-[#542E36]">
            Welcome Back
          </h1>
          <p className="mt-1 text-sm text-[#6E6562]">
            Manage every chapter, memory, photo, video, letter, and setting for
            4 Years of Us.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/media"
            className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-4 py-2.5 text-xs font-medium tracking-wider text-[#F8F5F0] uppercase transition hover:bg-[#3D1F26]"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Media
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 rounded-xl border border-[#542E36]/20 bg-white px-4 py-2.5 text-xs font-medium tracking-wider text-[#542E36] uppercase transition hover:border-[#542E36]"
          >
            <Settings className="h-3.5 w-3.5" />
            Site Settings
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#C99B9B] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-[0.18em] text-[#6E6562] uppercase">
                {card.label}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#542E36] transition group-hover:bg-[#542E36] group-hover:text-white">
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-4 font-serif text-4xl font-normal text-[#292626]">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-[#6E6562]">{card.sub}</p>
          </Link>
        ))}
      </div>

      {/* Recent Uploads */}
      <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#292626]">
              Recent Uploads
            </h2>
            <p className="text-xs text-[#6E6562]">
              Latest photos and videos added to Supabase Storage.
            </p>
          </div>
          <Link
            href="/admin/media"
            className="text-xs font-medium tracking-wider text-[#542E36] uppercase hover:underline"
          >
            Manage All &rarr;
          </Link>
        </div>

        {recentUploads.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#542E36]/20 bg-[#F8F5F0] px-6 py-12 text-center">
            <ImageIcon className="mx-auto h-7 w-7 text-[#C99B9B]" />
            <p className="mt-3 font-serif text-xl text-[#292626]">
              No uploads yet
            </p>
            <p className="mt-1 text-xs text-[#6E6562]">
              Start by uploading your favorite photos and videos in the Media
              Library.
            </p>
            <Link
              href="/admin/media"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#542E36] px-5 py-2 text-xs font-medium tracking-wider text-white uppercase"
            >
              <Upload className="h-3.5 w-3.5" />
              Go to Media Library
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {recentUploads.map((item) => {
              const previewUrl =
                (item.thumbnail_path &&
                  signed.get(
                    `${item.bucket_name}:${item.thumbnail_path.replace(/^\/+/, "")}`
                  )) ||
                signed.get(
                  `${item.bucket_name}:${item.file_path.replace(/^\/+/, "")}`
                );
              return (
                <Link
                  key={item.id}
                  href="/admin/media"
                  className="group overflow-hidden rounded-xl border border-[#542E36]/10 bg-[#F8F5F0]"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#E9E0D5]">
                    {previewUrl ? (
                      item.media_type === "video" && !item.thumbnail_path ? (
                        <video
                          src={previewUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={previewUrl}
                          alt={item.caption || item.file_name}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                      )
                    ) : null}
                    <span className="absolute right-2 bottom-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] text-white uppercase">
                      {item.media_type}
                    </span>
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-medium text-[#292626]">
                      {item.caption || item.file_name}
                    </p>
                    <p className="text-[10px] text-[#6E6562]">
                      {formatShortDate(item.created_at)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
