"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Calendar,
  MapPin,
  Loader2,
  X,
  Tag,
} from "lucide-react";
import type {
  Chapter,
  MediaItem,
  Memory,
  MemoryCategory,
} from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { formatShortDate, slugify } from "@/lib/utils";

interface MemoryFormState {
  id?: string;
  title: string;
  slug: string;
  chapter_id: string;
  description: string;
  memory_date: string;
  location: string;
  category: string;
  is_special: boolean;
  cover_media_id: string;
  sort_order: number;
  is_published: boolean;
}

const EMPTY_FORM: MemoryFormState = {
  title: "",
  slug: "",
  chapter_id: "",
  description: "",
  memory_date: "",
  location: "",
  category: "",
  is_special: true,
  cover_media_id: "",
  sort_order: 0,
  is_published: true,
};

export function MemoriesManager({
  initialMemories,
  chapters,
  initialCategories,
  mediaOptions,
}: {
  initialMemories: Memory[];
  chapters: Pick<Chapter, "id" | "title" | "year">[];
  initialCategories: MemoryCategory[];
  mediaOptions: Pick<
    MediaItem,
    "id" | "file_name" | "caption" | "media_type" | "signed_url" | "thumbnail_url"
  >[];
}) {
  const router = useRouter();
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const [categories, setCategories] =
    useState<MemoryCategory[]>(initialCategories);
  const [editing, setEditing] = useState<MemoryFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCat, setAddingCat] = useState(false);

  const chapterMap = new Map(chapters.map((c) => [c.id, c]));
  const mediaMap = new Map(mediaOptions.map((m) => [m.id, m]));

  const openCreate = () => {
    setError(null);
    setEditing({
      ...EMPTY_FORM,
      chapter_id: chapters[0]?.id ?? "",
      category: categories[0]?.name ?? "",
      sort_order: memories.length + 1,
    });
  };

  const openEdit = (mem: Memory) => {
    setError(null);
    setEditing({
      id: mem.id,
      title: mem.title,
      slug: mem.slug,
      chapter_id: mem.chapter_id ?? "",
      description: mem.description ?? "",
      memory_date: mem.memory_date ?? "",
      location: mem.location ?? "",
      category: mem.category ?? "",
      is_special: mem.is_special,
      cover_media_id: mem.cover_media_id ?? "",
      sort_order: mem.sort_order,
      is_published: mem.is_published,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      const slug =
        editing.slug.trim() || `${slugify(editing.title)}-${Date.now().toString(36).slice(-4)}`;
      const payload = {
        title: editing.title.trim(),
        slug,
        chapter_id: editing.chapter_id || null,
        description: editing.description.trim() || null,
        memory_date: editing.memory_date || null,
        location: editing.location.trim() || null,
        category: editing.category.trim() || null,
        is_special: editing.is_special,
        cover_media_id: editing.cover_media_id || null,
        sort_order: Number(editing.sort_order) || 0,
        is_published: editing.is_published,
      };

      if (editing.id) {
        const { data, error: updateErr } = await supabase
          .from("memories")
          .update(payload)
          .eq("id", editing.id)
          .select("*")
          .single();
        if (updateErr) throw updateErr;
        setMemories((prev) =>
          prev.map((m) => (m.id === editing.id ? (data as Memory) : m))
        );
      } else {
        const { data, error: insertErr } = await supabase
          .from("memories")
          .insert(payload)
          .select("*")
          .single();
        if (insertErr) throw insertErr;
        setMemories((prev) => [data as Memory, ...prev]);
      }

      setEditing(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save memory.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (mem: Memory) => {
    const supabase = createClient();
    const next = !mem.is_published;
    const { error: err } = await supabase
      .from("memories")
      .update({ is_published: next })
      .eq("id", mem.id);
    if (!err) {
      setMemories((prev) =>
        prev.map((m) => (m.id === mem.id ? { ...m, is_published: next } : m))
      );
      router.refresh();
    }
  };

  const handleDelete = async (mem: Memory) => {
    if (!window.confirm(`Delete memory "${mem.title}"?`)) return;
    const supabase = createClient();
    const { error: err } = await supabase
      .from("memories")
      .delete()
      .eq("id", mem.id);
    if (!err) {
      setMemories((prev) => prev.filter((m) => m.id !== mem.id));
      router.refresh();
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setAddingCat(true);
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("memory_categories")
        .insert({
          name: trimmed,
          slug: slugify(trimmed),
          sort_order: categories.length + 1,
        })
        .select("*")
        .single();
      if (!err && data) {
        setCategories((prev) => [...prev, data as MemoryCategory]);
        setNewCategoryName("");
        router.refresh();
      }
    } finally {
      setAddingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: MemoryCategory) => {
    if (!window.confirm(`Remove category "${cat.name}"?`)) return;
    const supabase = createClient();
    const { error: err } = await supabase
      .from("memory_categories")
      .delete()
      .eq("id", cat.id);
    if (!err) {
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
            Stories &amp; Special Moments
          </p>
          <h1 className="mt-1 font-serif text-4xl font-light text-[#542E36]">
            Memories
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-5 py-2.5 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-[#3D1F26]"
        >
          <Plus className="h-4 w-4" />
          New Memory
        </button>
      </div>

      {/* Category Manager */}
      <section className="rounded-2xl border border-[#542E36]/10 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#C99B9B]" />
            <h2 className="text-xs font-semibold tracking-[0.2em] text-[#542E36] uppercase">
              Memory Categories
            </h2>
          </div>
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Add new category..."
              className="rounded-xl border border-[#542E36]/15 bg-[#F8F5F0] px-3.5 py-1.5 text-xs outline-none focus:border-[#542E36]"
            />
            <button
              type="submit"
              disabled={addingCat || !newCategoryName.trim()}
              className="rounded-xl bg-[#542E36] px-4 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              Add
            </button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <span
              key={cat.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#542E36]/15 bg-[#F8F5F0] px-3 py-1 text-xs text-[#292626]"
            >
              {cat.name}
              <button
                type="button"
                onClick={() => handleDeleteCategory(cat)}
                className="text-[#6E6562] hover:text-rose-700"
                aria-label={`Delete ${cat.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* Memories List */}
      {memories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#542E36]/20 bg-white px-6 py-16 text-center">
          <p className="font-serif text-2xl text-[#292626]">
            No memories created yet
          </p>
          <p className="mt-1 text-xs text-[#6E6562]">
            Click &ldquo;New Memory&rdquo; to document your first date, trips,
            and celebrations.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {memories.map((mem) => {
            const chapter = mem.chapter_id
              ? chapterMap.get(mem.chapter_id)
              : null;
            const cover = mem.cover_media_id
              ? mediaMap.get(mem.cover_media_id)
              : null;
            const thumb = cover?.thumbnail_url || cover?.signed_url;

            return (
              <div
                key={mem.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#542E36]/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-[#E9E0D5]">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={mem.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[11px] text-[#6E6562]">
                      No cover
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {mem.category && (
                      <span className="rounded-full bg-[#F8F5F0] px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-[#542E36] uppercase">
                        {mem.category}
                      </span>
                    )}
                    {mem.is_special && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C99B9B]/20 px-2 py-0.5 text-[10px] font-medium text-[#542E36]">
                        <Star className="h-2.5 w-2.5 fill-current" />
                        Special
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase ${
                        mem.is_published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {mem.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <h3 className="mt-1 truncate font-serif text-2xl text-[#292626]">
                    {mem.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#6E6562]">
                    {chapter && <span>Chapter: {chapter.title}</span>}
                    {mem.memory_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-[#C99B9B]" />
                        {formatShortDate(mem.memory_date)}
                      </span>
                    )}
                    {mem.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#C99B9B]" />
                        {mem.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePublish(mem)}
                    className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0]"
                    title={mem.is_published ? "Unpublish" : "Publish"}
                  >
                    {mem.is_published ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(mem)}
                    className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0]"
                    title="Edit memory"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(mem)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                    title="Delete memory"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FBF8F3] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#542E36]/10 pb-4">
              <h2 className="font-serif text-3xl text-[#542E36]">
                {editing.id ? "Edit Memory" : "Create Memory"}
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
              <div>
                <label className="mb-1 block text-xs font-medium text-[#292626]">
                  Memory Title *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  placeholder="Our First Trip Together"
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Chapter
                  </label>
                  <select
                    value={editing.chapter_id}
                    onChange={(e) =>
                      setEditing({ ...editing, chapter_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {chapters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.year})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Category
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">None</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editing.memory_date}
                    onChange={(e) =>
                      setEditing({ ...editing, memory_date: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editing.location}
                    onChange={(e) =>
                      setEditing({ ...editing, location: e.target.value })
                    }
                    placeholder="Bali, Indonesia"
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292626]">
                  Story / Description
                </label>
                <textarea
                  rows={5}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  placeholder="Write the memory as you remember it..."
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Cover Media (from Media Library)
                  </label>
                  <select
                    value={editing.cover_media_id}
                    onChange={(e) =>
                      setEditing({ ...editing, cover_media_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Auto (first attached media)</option>
                    {mediaOptions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.caption || m.file_name} ({m.media_type})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editing.sort_order}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        sort_order: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#292626]">
                  <input
                    type="checkbox"
                    checked={editing.is_special}
                    onChange={(e) =>
                      setEditing({ ...editing, is_special: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#542E36]"
                  />
                  Feature on Home Special Moments
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-[#292626]">
                  <input
                    type="checkbox"
                    checked={editing.is_published}
                    onChange={(e) =>
                      setEditing({ ...editing, is_published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#542E36]"
                  />
                  Published
                </label>
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs text-rose-700">
                  {error}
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
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-6 py-2.5 text-xs font-medium tracking-wider text-white uppercase hover:bg-[#3D1F26] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Memory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
