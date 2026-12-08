"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  Trash2,
  Pencil,
  Film,
  Image as ImageIcon,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type {
  Chapter,
  MediaItem,
  Memory,
  MemoryCategory,
} from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  formatBytes,
  formatShortDate,
  sanitizeFilename,
} from "@/lib/utils";

interface QueuedFile {
  localId: string;
  file: File;
  previewUrl: string;
  mediaType: "image" | "video";
  caption: string;
  takenAt: string;
  location: string;
  status: "queued" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
}

async function extractVideoPoster(file: File): Promise<Blob | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    const cleanup = () => URL.revokeObjectURL(url);

    video.onloadeddata = () => {
      try {
        video.currentTime = Math.min(1, video.duration / 3 || 0);
      } catch {
        cleanup();
        resolve(null);
      }
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        const maxW = 720;
        const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          cleanup();
          resolve(null);
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            cleanup();
            resolve(blob);
          },
          "image/jpeg",
          0.78
        );
      } catch {
        cleanup();
        resolve(null);
      }
    };

    video.onerror = () => {
      cleanup();
      resolve(null);
    };
  });
}

function detectMediaType(file: File): "image" | "video" | null {
  const type = file.type.toLowerCase();
  if (
    ALLOWED_IMAGE_MIME_TYPES.includes(
      type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    ) ||
    /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name)
  ) {
    return "image";
  }
  if (
    ALLOWED_VIDEO_MIME_TYPES.includes(
      type as (typeof ALLOWED_VIDEO_MIME_TYPES)[number]
    ) ||
    /\.(mp4|webm|mov)$/i.test(file.name)
  ) {
    return "video";
  }
  return null;
}

export function MediaManager({
  initialMedia,
  chapters,
  memories,
  categories,
}: {
  initialMedia: MediaItem[];
  chapters: Pick<Chapter, "id" | "title" | "year">[];
  memories: Pick<Memory, "id" | "title" | "chapter_id">[];
  categories: MemoryCategory[];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [media, setMedia] = useState<MediaItem[]>(initialMedia);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingBatch, setUploadingBatch] = useState(false);

  // Batch assignment targets
  const [targetChapterId, setTargetChapterId] = useState("");
  const [targetMemoryId, setTargetMemoryId] = useState("");
  const [targetCategory, setTargetCategory] = useState("");

  // Library filters
  const [filterType, setFilterType] = useState<"all" | "image" | "video">("all");
  const [filterChapter, setFilterChapter] = useState("all");

  // Edit modal state
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [replacingFile, setReplacingFile] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const enqueueFiles = (fileList: FileList | File[]) => {
    const incoming: QueuedFile[] = [];
    Array.from(fileList).forEach((file) => {
      const mediaType = detectMediaType(file);
      if (!mediaType) {
        incoming.push({
          localId: `${Date.now()}-${Math.random()}`,
          file,
          previewUrl: "",
          mediaType: "image",
          caption: "",
          takenAt: "",
          location: "",
          status: "error",
          progress: 0,
          error: "Unsupported format. Use JPG, PNG, WebP, HEIC, MP4, WebM, or MOV.",
        });
        return;
      }

      const maxBytes = mediaType === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (file.size > maxBytes) {
        incoming.push({
          localId: `${Date.now()}-${Math.random()}`,
          file,
          previewUrl: "",
          mediaType,
          caption: "",
          takenAt: "",
          location: "",
          status: "error",
          progress: 0,
          error: `File exceeds ${formatBytes(maxBytes)} limit.`,
        });
        return;
      }

      incoming.push({
        localId: `${Date.now()}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        mediaType,
        caption: "",
        takenAt: "",
        location: "",
        status: "queued",
        progress: 0,
      });
    });

    setQueue((prev) => [...prev, ...incoming]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      enqueueFiles(e.dataTransfer.files);
    }
  };

  const uploadQueuedFiles = async () => {
    const pending = queue.filter((q) => q.status === "queued");
    if (pending.length === 0) return;

    setUploadingBatch(true);
    const supabase = createClient();

    for (const item of pending) {
      setQueue((prev) =>
        prev.map((q) =>
          q.localId === item.localId
            ? { ...q, status: "uploading", progress: 20 }
            : q
        )
      );

      try {
        const bucket =
          item.mediaType === "video" ? "memories-videos" : "memories-images";
        const folderPrefix = targetMemoryId
          ? `memories/${targetMemoryId}`
          : targetChapterId
            ? `chapters/${targetChapterId}`
            : "general";
        const cleanName = sanitizeFilename(item.file.name);
        const filePath = `${folderPrefix}/${Date.now()}-${cleanName}`;

        const mimeType =
          item.file.type ||
          (item.mediaType === "video" ? "video/mp4" : "image/jpeg");

        const { error: uploadErr } = await supabase.storage
          .from(bucket)
          .upload(filePath, item.file, {
            upsert: false,
            contentType: mimeType,
          });

        if (uploadErr) throw uploadErr;

        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId ? { ...q, progress: 65 } : q
          )
        );

        let thumbnailPath: string | null = null;
        if (item.mediaType === "video") {
          const posterBlob = await extractVideoPoster(item.file);
          if (posterBlob) {
            const posterPath = `posters/${Date.now()}-${cleanName}.jpg`;
            const { error: posterErr } = await supabase.storage
              .from("memories-videos")
              .upload(posterPath, posterBlob, {
                upsert: true,
                contentType: "image/jpeg",
              });
            if (!posterErr) {
              thumbnailPath = posterPath;
            }
          }
        }

        const { data: inserted, error: dbErr } = await supabase
          .from("media")
          .insert({
            memory_id: targetMemoryId || null,
            chapter_id: targetChapterId || null,
            bucket_name: bucket,
            file_name: item.file.name,
            file_path: filePath,
            thumbnail_path: thumbnailPath,
            media_type: item.mediaType,
            mime_type: mimeType,
            file_size: item.file.size,
            caption: item.caption.trim() || null,
            taken_at: item.takenAt || null,
            location: item.location.trim() || null,
            category: targetCategory || null,
            sort_order: media.length + 1,
            is_published: true,
          })
          .select("*")
          .single();

        if (dbErr) {
          await supabase.storage.from(bucket).remove([filePath]);
          throw dbErr;
        }

        const createdItem: MediaItem = {
          ...(inserted as MediaItem),
          signed_url: item.previewUrl,
        };

        setMedia((prev) => [createdItem, ...prev]);
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId
              ? { ...q, status: "done", progress: 100 }
              : q
          )
        );
      } catch (err) {
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId
              ? {
                  ...q,
                  status: "error",
                  progress: 0,
                  error: err instanceof Error ? err.message : "Upload failed",
                }
              : q
          )
        );
      }
    }

    setUploadingBatch(false);
    router.refresh();
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("media")
        .update({
          caption: editing.caption?.trim() || null,
          description: editing.description?.trim() || null,
          taken_at: editing.taken_at || null,
          location: editing.location?.trim() || null,
          category: editing.category || null,
          chapter_id: editing.chapter_id || null,
          memory_id: editing.memory_id || null,
          sort_order: Number(editing.sort_order) || 0,
          is_featured: editing.is_featured,
          is_published: editing.is_published,
        })
        .eq("id", editing.id);

      if (!error) {
        setMedia((prev) =>
          prev.map((m) => (m.id === editing.id ? { ...m, ...editing } : m))
        );
        setEditing(null);
        router.refresh();
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleReplaceFile = async (newFile: File) => {
    if (!editing) return;
    const detected = detectMediaType(newFile);
    if (!detected) {
      window.alert("Unsupported file type.");
      return;
    }
    const maxBytes = detected === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (newFile.size > maxBytes) {
      window.alert(`File exceeds ${formatBytes(maxBytes)} limit.`);
      return;
    }

    setReplacingFile(true);
    try {
      const supabase = createClient();
      const newBucket =
        detected === "video" ? "memories-videos" : "memories-images";
      const newPath = `replaced/${Date.now()}-${sanitizeFilename(newFile.name)}`;
      const mimeType =
        newFile.type || (detected === "video" ? "video/mp4" : "image/jpeg");

      const { error: uploadErr } = await supabase.storage
        .from(newBucket)
        .upload(newPath, newFile, { upsert: true, contentType: mimeType });
      if (uploadErr) throw uploadErr;

      const oldBucket = editing.bucket_name;
      const oldPath = editing.file_path;

      const { error: updateErr } = await supabase
        .from("media")
        .update({
          bucket_name: newBucket,
          file_name: newFile.name,
          file_path: newPath,
          media_type: detected,
          mime_type: mimeType,
          file_size: newFile.size,
        })
        .eq("id", editing.id);
      if (updateErr) throw updateErr;

      await supabase.storage.from(oldBucket).remove([oldPath]);

      const previewUrl = URL.createObjectURL(newFile);
      const updatedItem: MediaItem = {
        ...editing,
        bucket_name: newBucket,
        file_name: newFile.name,
        file_path: newPath,
        media_type: detected,
        mime_type: mimeType,
        file_size: newFile.size,
        signed_url: previewUrl,
      };
      setEditing(updatedItem);
      setMedia((prev) =>
        prev.map((m) => (m.id === updatedItem.id ? updatedItem : m))
      );
      router.refresh();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Failed to replace file."
      );
    } finally {
      setReplacingFile(false);
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (
      !window.confirm(
        `Permanently delete "${item.caption || item.file_name}" from database and Supabase Storage?`
      )
    ) {
      return;
    }

    setDeletingId(item.id);
    try {
      const res = await fetch(`/api/admin/media/${item.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMedia((prev) => prev.filter((m) => m.id !== item.id));
        router.refresh();
      } else {
        const data = (await res.json()) as { error?: string };
        window.alert(data.error || "Could not delete media.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  const moveMediaOrder = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= filteredMedia.length) return;
    const current = filteredMedia[index];
    const swapWith = filteredMedia[target];

    const supabase = createClient();
    await Promise.all([
      supabase
        .from("media")
        .update({ sort_order: swapWith.sort_order })
        .eq("id", current.id),
      supabase
        .from("media")
        .update({ sort_order: current.sort_order })
        .eq("id", swapWith.id),
    ]);

    setMedia((prev) => {
      const next = prev.map((m) => {
        if (m.id === current.id) return { ...m, sort_order: swapWith.sort_order };
        if (m.id === swapWith.id) return { ...m, sort_order: current.sort_order };
        return m;
      });
      return next.sort((a, b) => a.sort_order - b.sort_order);
    });
    router.refresh();
  };

  const filteredMedia = media.filter((m) => {
    if (filterType !== "all" && m.media_type !== filterType) return false;
    if (filterChapter !== "all" && m.chapter_id !== filterChapter) return false;
    return true;
  });

  const queuedCount = queue.filter((q) => q.status === "queued").length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
          Supabase Storage Manager
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-[#542E36]">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-[#6E6562]">
          Drag &amp; drop multiple photos (up to 20 MB) or videos (up to 50 MB).
          Video poster thumbnails are generated automatically.
        </p>
      </div>

      {/* Upload Dropzone & Batch Targets */}
      <section className="rounded-3xl border border-[#542E36]/12 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium tracking-wider text-[#6E6562] uppercase">
              Assign to Chapter
            </label>
            <select
              value={targetChapterId}
              onChange={(e) => setTargetChapterId(e.target.value)}
              className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0] px-3 py-2 text-xs"
            >
              <option value="">None (General Gallery)</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.year})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium tracking-wider text-[#6E6562] uppercase">
              Assign to Memory
            </label>
            <select
              value={targetMemoryId}
              onChange={(e) => setTargetMemoryId(e.target.value)}
              className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0] px-3 py-2 text-xs"
            >
              <option value="">None</option>
              {memories.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium tracking-wider text-[#6E6562] uppercase">
              Category Tag
            </label>
            <select
              value={targetCategory}
              onChange={(e) => setTargetCategory(e.target.value)}
              className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0] px-3 py-2 text-xs"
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

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
            isDragging
              ? "border-[#542E36] bg-[#542E36]/5"
              : "border-[#C99B9B]/55 bg-[#F8F5F0]/70 hover:border-[#542E36]"
          }`}
        >
          <UploadCloud className="h-9 w-9 text-[#542E36]" />
          <p className="mt-3 font-serif text-2xl text-[#292626]">
            Drop photos or videos here, or click to browse
          </p>
          <p className="mt-1 text-xs text-[#6E6562]">
            Photos: JPG, PNG, WebP, HEIC, AVIF (max 20 MB) &middot; Videos: MP4,
            WebM, MOV (max 50 MB)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) enqueueFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {/* Preview Queue */}
        {queue.length > 0 && (
          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-wider text-[#542E36] uppercase">
                Upload Queue ({queue.length})
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQueue([])}
                  disabled={uploadingBatch}
                  className="rounded-lg border border-[#542E36]/20 px-3 py-1.5 text-xs text-[#6E6562] hover:bg-[#F8F5F0]"
                >
                  Clear Queue
                </button>
                <button
                  type="button"
                  onClick={uploadQueuedFiles}
                  disabled={uploadingBatch || queuedCount === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-5 py-2 text-xs font-medium tracking-wider text-white uppercase hover:bg-[#3D1F26] disabled:opacity-50"
                >
                  {uploadingBatch && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Upload {queuedCount} {queuedCount === 1 ? "File" : "Files"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {queue.map((item) => (
                <div
                  key={item.localId}
                  className="flex gap-3 rounded-xl border border-[#542E36]/12 bg-[#FBF8F3] p-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#E9E0D5]">
                    {item.previewUrl ? (
                      item.mediaType === "video" ? (
                        <video
                          src={item.previewUrl}
                          muted
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#6E6562]">
                        {item.mediaType === "video" ? (
                          <Film className="h-5 w-5" />
                        ) : (
                          <ImageIcon className="h-5 w-5" />
                        )}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-medium text-[#292626]">
                        {item.file.name}{" "}
                        <span className="text-[#6E6562]">
                          ({formatBytes(item.file.size)})
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setQueue((prev) =>
                            prev.filter((q) => q.localId !== item.localId)
                          )
                        }
                        className="text-[#6E6562] hover:text-rose-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {item.status === "queued" && (
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={item.caption}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.localId === item.localId
                                  ? { ...q, caption: e.target.value }
                                  : q
                              )
                            )
                          }
                          placeholder="Caption..."
                          className="col-span-2 rounded-lg border border-[#542E36]/15 bg-white px-2.5 py-1 text-xs"
                        />
                        <input
                          type="date"
                          value={item.takenAt}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.localId === item.localId
                                  ? { ...q, takenAt: e.target.value }
                                  : q
                              )
                            )
                          }
                          className="rounded-lg border border-[#542E36]/15 bg-white px-2 py-1 text-[11px]"
                        />
                        <input
                          type="text"
                          value={item.location}
                          onChange={(e) =>
                            setQueue((prev) =>
                              prev.map((q) =>
                                q.localId === item.localId
                                  ? { ...q, location: e.target.value }
                                  : q
                              )
                            )
                          }
                          placeholder="Location"
                          className="rounded-lg border border-[#542E36]/15 bg-white px-2 py-1 text-[11px]"
                        />
                      </div>
                    )}

                    {item.status === "uploading" && (
                      <div className="pt-1">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9E0D5]">
                          <div
                            style={{ width: `${item.progress}%` }}
                            className="h-full bg-[#542E36] transition-all duration-300"
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-[#542E36]">
                          Uploading to Supabase Storage...
                        </p>
                      </div>
                    )}

                    {item.status === "done" && (
                      <p className="inline-flex items-center gap-1 text-xs text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Uploaded
                      </p>
                    )}

                    {item.status === "error" && (
                      <p className="inline-flex items-center gap-1 text-xs text-rose-700">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {item.error}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Existing Media Filter & Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-[#292626]">
            Saved Media ({filteredMedia.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "image", "video"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                  filterType === t
                    ? "bg-[#542E36] text-white"
                    : "border border-[#542E36]/15 bg-white text-[#292626]"
                }`}
              >
                {t === "all" ? "All" : `${t}s`}
              </button>
            ))}
            <select
              value={filterChapter}
              onChange={(e) => setFilterChapter(e.target.value)}
              className="rounded-full border border-[#542E36]/15 bg-white px-3.5 py-1.5 text-xs"
            >
              <option value="all">All Chapters</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredMedia.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#542E36]/20 bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl text-[#292626]">
              No media items found
            </p>
            <p className="mt-1 text-xs text-[#6E6562]">
              Drop photos or videos in the box above to upload them directly to
              Supabase Storage.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMedia.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#542E36]/10 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#292626]/10">
                  {item.media_type === "video" ? (
                    item.thumbnail_url ? (
                      <img
                        src={item.thumbnail_url}
                        alt={item.caption || item.file_name}
                        className="h-full w-full object-cover"
                      />
                    ) : item.signed_url ? (
                      <video
                        src={item.signed_url}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                    ) : null
                  ) : item.signed_url ? (
                    <img
                      src={item.signed_url}
                      alt={item.caption || item.file_name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}

                  <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                    <span className="rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] text-white uppercase">
                      {item.media_type}
                    </span>
                    {!item.is_published && (
                      <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] text-white uppercase">
                        Hidden
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="truncate font-serif text-lg text-[#292626]">
                    {item.caption || item.file_name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E6562]">
                    {formatBytes(item.file_size)}
                    {item.taken_at ? ` · ${formatShortDate(item.taken_at)}` : ""}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#542E36]/10 pt-3">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveMediaOrder(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-lg border border-[#542E36]/15 p-1.5 text-[#542E36] hover:bg-[#F8F5F0] disabled:opacity-30"
                        title="Move earlier"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveMediaOrder(idx, 1)}
                        disabled={idx === filteredMedia.length - 1}
                        className="rounded-lg border border-[#542E36]/15 p-1.5 text-[#542E36] hover:bg-[#F8F5F0] disabled:opacity-30"
                        title="Move later"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="rounded-lg border border-[#542E36]/15 p-1.5 text-[#542E36] hover:bg-[#F8F5F0]"
                        title="Edit metadata / Replace file"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        disabled={deletingId === item.id}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                        title="Delete from DB & Storage"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Metadata & Replace File Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#FBF8F3] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#542E36]/10 pb-4">
              <h2 className="font-serif text-3xl text-[#542E36]">Edit Media</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-2 text-[#6E6562] hover:bg-[#E9E0D5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              {/* Preview + Replace */}
              <div className="flex items-center gap-4">
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-[#E9E0D5]">
                  {editing.signed_url &&
                    (editing.media_type === "video" ? (
                      <video
                        src={editing.signed_url}
                        muted
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={editing.signed_url}
                        alt={editing.file_name}
                        className="h-full w-full object-cover"
                      />
                    ))}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#542E36]/20 bg-white px-4 py-2 text-xs font-medium tracking-wider text-[#542E36] uppercase hover:bg-[#F8F5F0]">
                  {replacingFile ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>{replacingFile ? "Replacing..." : "Replace File"}</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleReplaceFile(f);
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292626]">
                  Caption
                </label>
                <input
                  type="text"
                  value={editing.caption ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, caption: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292626]">
                  Description / Note
                </label>
                <textarea
                  rows={2}
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Date Taken
                  </label>
                  <input
                    type="date"
                    value={editing.taken_at ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, taken_at: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editing.location ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, location: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Chapter
                  </label>
                  <select
                    value={editing.chapter_id ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        chapter_id: e.target.value || null,
                      })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {chapters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Memory
                  </label>
                  <select
                    value={editing.memory_id ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        memory_id: e.target.value || null,
                      })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {memories.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292626]">
                    Category
                  </label>
                  <select
                    value={editing.category ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value || null,
                      })
                    }
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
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
                    className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#292626]">
                  <input
                    type="checkbox"
                    checked={editing.is_featured}
                    onChange={(e) =>
                      setEditing({ ...editing, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#542E36]"
                  />
                  Featured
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
                  disabled={savingEdit}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-6 py-2.5 text-xs font-medium tracking-wider text-white uppercase hover:bg-[#3D1F26]"
                >
                  {savingEdit && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
