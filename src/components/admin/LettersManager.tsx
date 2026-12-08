"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, X } from "lucide-react";
import type { LoveLetter } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";

interface LetterFormState {
  id?: string;
  title: string;
  salutation: string;
  content: string;
  signature: string;
  published_at: string;
  is_published: boolean;
  sort_order: number;
}

const EMPTY_LETTER: LetterFormState = {
  title: "",
  salutation: "My Dearest Sani,",
  content: "",
  signature: "Forever yours, Braven",
  published_at: new Date().toISOString().slice(0, 10),
  is_published: true,
  sort_order: 1,
};

export function LettersManager({
  initialLetters,
}: {
  initialLetters: LoveLetter[];
}) {
  const router = useRouter();
  const [letters, setLetters] = useState<LoveLetter[]>(initialLetters);
  const [editing, setEditing] = useState<LetterFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setError(null);
    setEditing({ ...EMPTY_LETTER, sort_order: letters.length + 1 });
  };

  const openEdit = (letter: LoveLetter) => {
    setError(null);
    setEditing({
      id: letter.id,
      title: letter.title,
      salutation: letter.salutation ?? "",
      content: letter.content,
      signature: letter.signature,
      published_at: letter.published_at
        ? letter.published_at.slice(0, 10)
        : "",
      is_published: letter.is_published,
      sort_order: letter.sort_order,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      const payload = {
        title: editing.title.trim(),
        salutation: editing.salutation.trim() || null,
        content: editing.content.trim(),
        signature: editing.signature.trim(),
        published_at: editing.published_at
          ? new Date(`${editing.published_at}T12:00:00Z`).toISOString()
          : null,
        is_published: editing.is_published,
        sort_order: Number(editing.sort_order) || 0,
      };

      if (editing.id) {
        const { data, error: err } = await supabase
          .from("love_letters")
          .update(payload)
          .eq("id", editing.id)
          .select("*")
          .single();
        if (err) throw err;
        setLetters((prev) =>
          prev.map((l) => (l.id === editing.id ? (data as LoveLetter) : l))
        );
      } else {
        const { data, error: err } = await supabase
          .from("love_letters")
          .insert(payload)
          .select("*")
          .single();
        if (err) throw err;
        setLetters((prev) => [...prev, data as LoveLetter]);
      }

      setEditing(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save letter.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (letter: LoveLetter) => {
    const supabase = createClient();
    const next = !letter.is_published;
    const { error: err } = await supabase
      .from("love_letters")
      .update({ is_published: next })
      .eq("id", letter.id);
    if (!err) {
      setLetters((prev) =>
        prev.map((l) => (l.id === letter.id ? { ...l, is_published: next } : l))
      );
      router.refresh();
    }
  };

  const handleDelete = async (letter: LoveLetter) => {
    if (!window.confirm(`Delete love letter "${letter.title}"?`)) return;
    const supabase = createClient();
    const { error: err } = await supabase
      .from("love_letters")
      .delete()
      .eq("id", letter.id);
    if (!err) {
      setLetters((prev) => prev.filter((l) => l.id !== letter.id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
            Personal Love Letters
          </p>
          <h1 className="mt-1 font-serif text-4xl font-light text-[#542E36]">
            Love Letter Editor
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-5 py-2.5 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-[#3D1F26]"
        >
          <Plus className="h-4 w-4" />
          Write New Letter
        </button>
      </div>

      {letters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#542E36]/20 bg-white px-6 py-16 text-center">
          <p className="font-serif text-2xl text-[#292626]">
            No love letters written yet
          </p>
          <p className="mt-1 text-xs text-[#6E6562]">
            Write a letter here and it will appear inside the wax-sealed
            envelope on /letter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {letters.map((letter) => (
            <div
              key={letter.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                      letter.is_published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {letter.is_published ? "Published" : "Draft"}
                  </span>
                  {letter.published_at && (
                    <span className="text-xs text-[#6E6562]">
                      {formatDate(letter.published_at)}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-serif text-2xl text-[#292626]">
                  {letter.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-[#6E6562]">
                  {letter.content}
                </p>
                {letter.signature && (
                  <p className="mt-2 font-hand text-2xl text-[#542E36]">
                    {letter.signature}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => togglePublish(letter)}
                  className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0]"
                  title={letter.is_published ? "Unpublish" : "Publish"}
                >
                  {letter.is_published ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(letter)}
                  className="rounded-lg border border-[#542E36]/15 p-2 text-[#542E36] hover:bg-[#F8F5F0]"
                  title="Edit letter"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(letter)}
                  className="rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                  title="Delete letter"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal with live stationery preview */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-[#FBF8F3] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#542E36]/10 pb-4">
              <h2 className="font-serif text-3xl text-[#542E36]">
                {editing.id ? "Edit Love Letter" : "Write Love Letter"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-2 text-[#6E6562] hover:bg-[#E9E0D5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2"
            >
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Letter Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    placeholder="Four Years of You & Me"
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#292626]">
                      Salutation
                    </label>
                    <input
                      type="text"
                      value={editing.salutation}
                      onChange={(e) =>
                        setEditing({ ...editing, salutation: e.target.value })
                      }
                      placeholder="My Dearest Sani,"
                      className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#292626]">
                      Publication Date
                    </label>
                    <input
                      type="date"
                      value={editing.published_at}
                      onChange={(e) =>
                        setEditing({ ...editing, published_at: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Letter Body *
                  </label>
                  <textarea
                    rows={10}
                    required
                    value={editing.content}
                    onChange={(e) =>
                      setEditing({ ...editing, content: e.target.value })
                    }
                    placeholder="Write from the heart..."
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm leading-relaxed"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Handwritten Signature
                  </label>
                  <input
                    type="text"
                    value={editing.signature}
                    onChange={(e) =>
                      setEditing({ ...editing, signature: e.target.value })
                    }
                    placeholder="Forever yours, Braven"
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-[#292626]">
                  <input
                    type="checkbox"
                    checked={editing.is_published}
                    onChange={(e) =>
                      setEditing({ ...editing, is_published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#542E36]"
                  />
                  Published on /letter
                </label>

                {error && (
                  <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs text-rose-700">
                    {error}
                  </p>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-6 py-2.5 text-xs font-medium tracking-wider text-white uppercase hover:bg-[#3D1F26]"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Save Letter
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="rounded-xl border border-[#542E36]/20 px-5 py-2.5 text-xs font-medium tracking-wider text-[#542E36] uppercase"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              {/* Live Stationery Preview */}
              <div className="paper-surface hidden flex-col rounded-2xl border border-[#542E36]/15 p-7 shadow-inner lg:flex">
                <p className="text-[10px] tracking-[0.26em] text-[#C99B9B] uppercase">
                  Live Stationery Preview
                </p>
                <h3 className="mt-4 font-serif text-2xl text-[#542E36]">
                  {editing.title || "Untitled Letter"}
                </h3>
                {editing.salutation && (
                  <p className="mt-4 font-serif text-lg italic text-[#292626]">
                    {editing.salutation}
                  </p>
                )}
                <div className="mt-4 flex-1 whitespace-pre-line font-serif text-base leading-relaxed text-[#292626]/90">
                  {editing.content || "Your words will appear here..."}
                </div>
                {editing.signature && (
                  <p className="mt-8 border-t border-[#542E36]/10 pt-5 font-hand text-3xl text-[#542E36]">
                    {editing.signature}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
