"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  Loader2,
  X,
} from "lucide-react";
import type { Chapter } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  sanitizeFilename,
  slugify,
} from "@/lib/utils";

interface ChapterFormState {
  id?: string;
  chapter_number: number;
  title: string;
  subtitle: string;
  slug: string;
  year: string;
  period_start: string;
  period_end: string;
  description: string;
  personal_note: string;
  cover_image: string;
  cover_bucket: "website-assets" | "memories-images";
  sort_order: number;
  is_published: boolean;
}

const EMPTY_FORM: ChapterFormState = {
  chapter_number: 1,
  title: "",
  subtitle: "",
  slug: "",
  year: "",
  period_start: "",
  period_end: "",
  description: "",
  personal_note: "",
  cover_image: "",
  cover_bucket: "website-assets",
  sort_order: 1,
  is_published: true,
};

export function ChaptersManager({
  initialChapters,
}: {
  initialChapters: Chapter[];
}) {
  const router = useRouter();
  const [chapters, setChapters] = useState<Chapter[]>(initialChapters);
  const [editing, setEditing] = useState<ChapterFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openCreate = () => {
    const nextNum = chapters.length + 1;
    setCoverPreview(null);
    setEditing({
      ...EMPTY_FORM,
      chapter_number: nextNum,
      subtitle: `Chapter ${String(nextNum).padStart(2, "0")}`,
      sort_order: nextNum,
    });
    setFeedback(null);
  };

  const openEdit = (ch: Chapter) => {
    setCoverPreview(ch.cover_url ?? null);
    setEditing({
      id: ch.id,
      chapter_number: ch.chapter_number,
      title: ch.title,
      subtitle: ch.subtitle ?? "",
      slug: ch.slug,
      year: ch.year,
      period_start: ch.period_start ?? "",
      period_end: ch.period_end ?? "",
      description: ch.description ?? "",
      personal_note: ch.personal_note ?? "",
      cover_image: ch.cover_image ?? "",
      cover_bucket:
        ch.cover_bucket === "memories-images"
          ? "memories-images"
          : "website-assets",
      sort_order: ch.sort_order,
      is_published: ch.is_published,
    });
    setFeedback(null);
  };

  const handleCoverUpload = async (file: File) => {
    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      setFeedback("Please upload a JPG, PNG, WebP, AVIF, or HEIC image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFeedback("Cover image must be under 20 MB.");
      return;
    }

    setUploadingCover(true);
    setFeedback(null);
    try {
      const supabase = createClient();
      const path = `chapters/${Date.now()}-${sanitizeFilename(file.name)}`;
      const { error } = await supabase.storage
        .from("website-assets")
        .upload(path, file, { upsert: true, contentType: file.type });

      if (error) throw error;

      setEditing((prev) =>
        prev
          ? { ...prev, cover_image: path, cover_bucket: "website-assets" }
          : prev
      );
      setCoverPreview(URL.createObjectURL(file));
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to upload cover photo."
      );
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const slug =
        editing.slug.trim() ||
        slugify(
          `chapter-${String(editing.chapter_number).padStart(2, "0")}-${editing.title}`
        );

      const payload = {
        chapter_number: Number(editing.chapter_number) || 1,
        title: editing.title.trim(),
        subtitle: editing.subtitle.trim() || null,
        slug,
        year: editing.year.trim(),
        period_start: editing.period_start || null,
        period_end: editing.period_end || null,
        description: editing.description.trim() || null,
        personal_note: editing.personal_note.trim() || null,
        cover_image: editing.cover_image.trim() || null,
        cover_bucket: editing.cover_bucket,
        sort_order: Number(editing.sort_order) || 0,
        is_published: editing.is_published,
      };

      if (editing.id) {
        const { data, error } = await supabase
          .from("chapters")
          .update(payload)
          .eq("id", editing.id)
          .select("*")
          .single();
        if (error) throw error;
        setChapters((prev) =>
          prev
            .map((c) =>
              c.id === editing.id
                ? { ...(data as Chapter), cover_url: coverPreview ?? c.cover_url }
                : c
            )
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        const { data, error } = await supabase
          .from("chapters")
          .insert(payload)
          .select("*")
          .single();
        if (error) throw error;
        setChapters((prev) =>
          [...prev, { ...(data as Chapter), cover_url: coverPreview }].sort(
            (a, b) => a.sort_order - b.sort_order
          )
        );
      }

      setEditing(null);
      router.refresh();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Could not save chapter."
      );
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (ch: Chapter) => {
    const supabase = createClient();
    const nextVal = !ch.is_published;
    const { error } = await supabase
      .from("chapters")
      .update({ is_published: nextVal })
      .eq("id", ch.id);
    if (!error) {
      setChapters((prev) =>
        prev.map((c) => (c.id === ch.id ? { ...c, is_published: nextVal } : c))
      );
      router.refresh();
    }
  };

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= chapters.length) return;
    const updated = [...chapters];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    const reordered = updated.map((ch, idx) => ({ ...ch, sort_order: idx + 1 }));
    setChapters(reordered);

    const supabase = createClient();
    await Promise.all(
      reordered.map((ch) =>
        supabase
          .from("chapters")
          .update({ sort_order: ch.sort_order })
          .eq("id", ch.id)
      )
    );
    router.refresh();
  };

  const handleDelete = async (ch: Chapter) => {
    if (
      !window.confirm(
        `Delete "${ch.title}"? Memories and media linked to it will be kept but unassigned.`
      )
    ) {
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.from("chapters").delete().eq("id", ch.id);
    if (!error) {
      setChapters((prev) => prev.filter((c) => c.id !== ch.id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
            Timeline Story
          </p>
          <h1 className="mt-1 font-serif text-4xl font-light text-[#542E36]">
            Chapters
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-5 py-2.5 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-[#3D1F26]"
        >
          <Plus className="h-4 w-4" />
          New Chapter
        </button>
      </div>

      {/* Chapter list */}
      <div className="space-y-3">
        {chapters.map((ch, index) => (
          <div
            key={ch.id}
            className="flex flex-col gap-4 rounded-2xl border border-[#542E36]/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-[#E9E0D5]">
              {ch.cover_url ? (
                <img
                  src={ch.cover_url}
                  alt={ch.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-serif text-2xl text-[#542E36]/45">
                  {String(ch.chapter_number).padStart(2, "0")}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium tracking-wider text-[#C99B9B] uppercase">
                  {ch.subtitle || `Chapter ${ch.chapter_number}`} &middot;{" "}
                  {ch.year || "No year"}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                    ch.is_published
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {ch.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="mt-1 truncate font-serif text-2xl text-[#292626]">
                {ch.title}
              </h3>
              {ch.description && (
                <p className="mt-0.5 line-clamp-1 text-xs text-[#6E6562]">
                  {ch.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => moveOrder(index, -1)}
                disabled={index === 0}
                className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0] disabled:opacity-30"
                title="Move up"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveOrder(index, 1)}
                disabled={index === chapters.length - 1}
                className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0] disabled:opacity-30"
                title="Move down"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => togglePublish(ch)}
                className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0]"
                title={ch.is_published ? "Unpublish" : "Publish"}
              >
                {ch.is_published ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => openEdit(ch)}
                className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0]"
                title="Edit chapter"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ch)}
                className="rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                title="Delete chapter"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FBF8F3] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#542E36]/10 pb-4">
              <h2 className="font-serif text-3xl text-[#542E36]">
                {editing.id ? "Edit Chapter" : "Create Chapter"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-2 text-[#6E6562] hover:bg-[#E9E0D5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              {/* Cover Upload */}
              <div>
                <label className="mb-1.5 block text-xs font-medium tracking-wider text-[#292626] uppercase">
                  Chapter Cover Photo
                </label>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="h-28 w-44 overflow-hidden rounded-xl border border-[#542E36]/15 bg-[#E9E0D5]">
                    {coverPreview ? (
                      <img
                        src={coverPreview}
                        alt="Cover preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#6E6562]">
                        No cover yet
                      </div>
                    )}
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#542E36]/25 bg-white px-4 py-2.5 text-xs font-medium tracking-wider text-[#542E36] uppercase hover:bg-[#F8F5F0]">
                    {uploadingCover ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>
                      {uploadingCover ? "Uploading..." : "Upload Cover"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleCoverUpload(f);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Chapter #
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editing.chapter_number}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        chapter_number: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    placeholder="The Beginning"
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Subtitle / Label
                  </label>
                  <input
                    type="text"
                    value={editing.subtitle}
                    onChange={(e) =>
                      setEditing({ ...editing, subtitle: e.target.value })
                    }
                    placeholder="Chapter 01"
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Year / Period
                  </label>
                  <input
                    type="text"
                    value={editing.year}
                    onChange={(e) =>
                      setEditing({ ...editing, year: e.target.value })
                    }
                    placeholder="2022 — 2023"
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Period Start Date
                  </label>
                  <input
                    type="date"
                    value={editing.period_start}
                    onChange={(e) =>
                      setEditing({ ...editing, period_start: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Period End Date
                  </label>
                  <input
                    type="date"
                    value={editing.period_end}
                    onChange={(e) =>
                      setEditing({ ...editing, period_end: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292626]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292626]">
                  Personal Chapter Note (Optional italic quote)
                </label>
                <textarea
                  rows={2}
                  value={editing.personal_note}
                  onChange={(e) =>
                    setEditing({ ...editing, personal_note: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#292626]">
                  <input
                    type="checkbox"
                    checked={editing.is_published}
                    onChange={(e) =>
                      setEditing({ ...editing, is_published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#542E36]"
                  />
                  Published (visible on public website)
                </label>
              </div>

              {feedback && (
                <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs text-rose-700">
                  {feedback}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#542E36]/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-[#542E36]/20 px-5 py-2.5 text-xs font-medium tracking-wider text-[#542E36] uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingCover}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-6 py-2.5 text-xs font-medium tracking-wider text-white uppercase hover:bg-[#3D1F26] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Chapter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
