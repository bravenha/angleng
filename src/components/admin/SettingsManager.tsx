"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Upload,
  Trash2,
  Loader2,
  CheckCircle2,
  Music2,
  Shield,
  Sparkles,
  Plus,
  X,
} from "lucide-react";
import type { MusicTrack, SiteConfig } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_AUDIO_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_AUDIO_BYTES,
  MAX_VIDEO_BYTES,
  formatBytes,
  sanitizeFilename,
} from "@/lib/utils";

export function SettingsManager({
  initialConfig,
  initialTracks,
  hasPasscodeSet,
}: {
  initialConfig: SiteConfig;
  initialTracks: MusicTrack[];
  hasPasscodeSet: boolean;
}) {
  const router = useRouter();
  const [general, setGeneral] = useState(initialConfig.general);
  const [opening, setOpening] = useState(initialConfig.opening);
  const [closing, setClosing] = useState(initialConfig.closing);
  const [stats, setStats] = useState(initialConfig.stats);
  const [easterEggs, setEasterEggs] = useState(initialConfig.easter_eggs);
  const [visitorGate, setVisitorGate] = useState(initialConfig.visitor_gate);
  const [theme, setTheme] = useState(initialConfig.theme);

  const [openingPreview, setOpeningPreview] = useState<string | null>(
    initialConfig.openingBackgroundUrl
  );
  const [closingPreview, setClosingPreview] = useState<string | null>(
    initialConfig.closingBackgroundUrl
  );

  const [tracks, setTracks] = useState<MusicTrack[]>(initialTracks);
  const [newTrackTitle, setNewTrackTitle] = useState("");
  const [newTrackArtist, setNewTrackArtist] = useState("");
  const [uploadingMusic, setUploadingMusic] = useState(false);

  const [newPhrase, setNewPhrase] = useState("");

  const [newGatePassword, setNewGatePassword] = useState("");
  const [passcodeConfigured, setPasscodeConfigured] = useState(hasPasscodeSet);
  const [savingPasscode, setSavingPasscode] = useState(false);

  const [uploadingBg, setUploadingBg] = useState<"opening" | "closing" | null>(
    null
  );
  const [savingAll, setSavingAll] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleBackgroundUpload = async (
    target: "opening" | "closing",
    file: File
  ) => {
    const isImage = ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    );
    const isVideo = ALLOWED_VIDEO_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_VIDEO_MIME_TYPES)[number]
    );
    if (!isImage && !isVideo) {
      showToast("Please upload a JPG, PNG, WebP, HEIC, MP4, WebM, or MOV file.");
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      showToast("Background media must be under 50 MB.");
      return;
    }

    setUploadingBg(target);
    try {
      const supabase = createClient();
      const path = `backgrounds/${target}-${Date.now()}-${sanitizeFilename(file.name)}`;
      const { error } = await supabase.storage
        .from("website-assets")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw error;

      const localUrl = URL.createObjectURL(file);
      const bgType = isVideo ? "video" : "image";

      if (target === "opening") {
        setOpening((prev) => ({
          ...prev,
          background_path: path,
          background_type: bgType,
          background_bucket: "website-assets",
        }));
        setOpeningPreview(localUrl);
      } else {
        setClosing((prev) => ({
          ...prev,
          background_path: path,
          background_type: bgType,
          background_bucket: "website-assets",
        }));
        setClosingPreview(localUrl);
      }
      showToast(
        `${target === "opening" ? "Opening" : "Closing"} background uploaded. Click "Save All Settings" to publish.`
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to upload background."
      );
    } finally {
      setUploadingBg(null);
    }
  };

  const handleSaveAll = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAll(true);

    try {
      const supabase = createClient();
      const rows = [
        { key: "general", value: general, is_public: true },
        { key: "opening", value: opening, is_public: true },
        { key: "closing", value: closing, is_public: true },
        { key: "stats", value: stats, is_public: true },
        { key: "easter_eggs", value: easterEggs, is_public: true },
        { key: "visitor_gate", value: visitorGate, is_public: true },
        { key: "theme", value: theme, is_public: true },
      ];

      const { error } = await supabase
        .from("site_settings")
        .upsert(rows, { onConflict: "key" });

      if (error) throw error;
      showToast("All website settings saved and live!");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSavingAll(false);
    }
  };

  const handleMusicUpload = async (file: File) => {
    const validType =
      ALLOWED_AUDIO_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_AUDIO_MIME_TYPES)[number]
      ) || /\.(mp3|m4a|wav|ogg|aac|webm)$/i.test(file.name);

    if (!validType) {
      showToast("Please upload an MP3, M4A, WAV, OGG, or AAC audio file.");
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      showToast("Audio file must be under 30 MB.");
      return;
    }

    setUploadingMusic(true);
    try {
      const supabase = createClient();
      const path = `tracks/${Date.now()}-${sanitizeFilename(file.name)}`;
      const mimeType = file.type || "audio/mpeg";
      const { error: uploadErr } = await supabase.storage
        .from("background-music")
        .upload(path, file, { upsert: false, contentType: mimeType });
      if (uploadErr) throw uploadErr;

      const title =
        newTrackTitle.trim() ||
        file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

      const { data: inserted, error: dbErr } = await supabase
        .from("music_tracks")
        .insert({
          title,
          artist: newTrackArtist.trim() || null,
          file_path: path,
          mime_type: mimeType,
          file_size: file.size,
          is_active: true,
          sort_order: tracks.length + 1,
        })
        .select("*")
        .single();

      if (dbErr) {
        await supabase.storage.from("background-music").remove([path]);
        throw dbErr;
      }

      setTracks((prev) => [...prev, inserted as MusicTrack]);
      setNewTrackTitle("");
      setNewTrackArtist("");
      showToast("Background music track uploaded!");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to upload audio track."
      );
    } finally {
      setUploadingMusic(false);
    }
  };

  const toggleTrackActive = async (track: MusicTrack) => {
    const supabase = createClient();
    const next = !track.is_active;
    const { error } = await supabase
      .from("music_tracks")
      .update({ is_active: next })
      .eq("id", track.id);
    if (!error) {
      setTracks((prev) =>
        prev.map((t) => (t.id === track.id ? { ...t, is_active: next } : t))
      );
      router.refresh();
    }
  };

  const deleteTrack = async (track: MusicTrack) => {
    if (!window.confirm(`Delete track "${track.title}"?`)) return;
    const res = await fetch(`/api/admin/music/${track.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTracks((prev) => prev.filter((t) => t.id !== track.id));
      showToast("Track deleted.");
      router.refresh();
    }
  };

  const handleSavePasscode = async () => {
    setSavingPasscode(true);
    try {
      const res = await fetch("/api/admin/gate-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newGatePassword }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        cleared?: boolean;
        error?: string;
      };
      if (!res.ok) {
        showToast(data.error || "Could not update passcode.");
      } else {
        setPasscodeConfigured(!data.cleared);
        setNewGatePassword("");
        showToast(
          data.cleared
            ? "Visitor passcode cleared."
            : "Visitor passcode securely hashed and saved!"
        );
      }
    } finally {
      setSavingPasscode(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
            Configuration
          </p>
          <h1 className="mt-1 font-serif text-4xl font-light text-[#542E36]">
            Website Settings
          </h1>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={savingAll}
          className="inline-flex items-center gap-2 rounded-xl bg-[#542E36] px-6 py-3 text-xs font-medium tracking-wider text-white uppercase shadow-sm transition hover:bg-[#3D1F26] disabled:opacity-60"
        >
          {savingAll ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save All Settings
        </button>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      <form onSubmit={handleSaveAll} className="space-y-8">
        {/* 1. General Identity */}
        <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
          <h2 className="font-serif text-2xl text-[#542E36]">
            Couple &amp; Identity
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292626]">
                Partner One Name
              </label>
              <input
                type="text"
                value={general.partner_one}
                onChange={(e) =>
                  setGeneral({ ...general, partner_one: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292626]">
                Partner Two Name
              </label>
              <input
                type="text"
                value={general.partner_two}
                onChange={(e) =>
                  setGeneral({ ...general, partner_two: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292626]">
                Website Title
              </label>
              <input
                type="text"
                value={general.site_title}
                onChange={(e) =>
                  setGeneral({ ...general, site_title: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292626]">
                Relationship Start / Anniversary Date
              </label>
              <input
                type="date"
                value={general.anniversary_date}
                onChange={(e) =>
                  setGeneral({ ...general, anniversary_date: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292626]">
                Duration Label
              </label>
              <input
                type="text"
                value={general.duration_label}
                onChange={(e) =>
                  setGeneral({ ...general, duration_label: e.target.value })
                }
                placeholder="4 Years"
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#292626]">
                Tagline
              </label>
              <input
                type="text"
                value={general.tagline}
                onChange={(e) =>
                  setGeneral({ ...general, tagline: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#292626]">
                SEO / Social Description
              </label>
              <input
                type="text"
                value={general.seo_description}
                onChange={(e) =>
                  setGeneral({ ...general, seo_description: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 2. Opening & Closing Experience */}
        <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
          <h2 className="font-serif text-2xl text-[#542E36]">
            Opening &amp; Closing Chapters
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Opening */}
            <div className="space-y-4 rounded-2xl border border-[#542E36]/10 bg-[#FBF8F3] p-5">
              <p className="text-xs font-semibold tracking-wider text-[#542E36] uppercase">
                Opening Curtain
              </p>
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-[#3D1F26]">
                {openingPreview ? (
                  opening.background_type === "video" ? (
                    <video
                      src={openingPreview}
                      muted
                      loop
                      playsInline
                      controls
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={openingPreview}
                      alt="Opening backdrop"
                      className="h-full w-full object-cover"
                    />
                  )
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#E9E0D5]/70">
                    Velvet Burgundy Default Backdrop
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#542E36]/20 bg-white px-4 py-2 text-xs font-medium tracking-wider text-[#542E36] uppercase">
                  {uploadingBg === "opening" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Upload Photo / Video
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleBackgroundUpload("opening", f);
                    }}
                  />
                </label>
                {opening.background_path && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpening({ ...opening, background_path: null });
                      setOpeningPreview(null);
                    }}
                    className="text-xs text-rose-700 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Opening Quote
                </label>
                <input
                  type="text"
                  value={opening.headline}
                  onChange={(e) =>
                    setOpening({ ...opening, headline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Button Label
                </label>
                <input
                  type="text"
                  value={opening.cta_label}
                  onChange={(e) =>
                    setOpening({ ...opening, cta_label: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#292626]">
                <input
                  type="checkbox"
                  checked={opening.show_particles}
                  onChange={(e) =>
                    setOpening({ ...opening, show_particles: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#542E36]"
                />
                Show subtle floating light particles
              </label>
            </div>

            {/* Closing */}
            <div className="space-y-4 rounded-2xl border border-[#542E36]/10 bg-[#FBF8F3] p-5">
              <p className="text-xs font-semibold tracking-wider text-[#542E36] uppercase">
                Final Chapter (Closing)
              </p>
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-[#3D1F26]">
                {closingPreview ? (
                  closing.background_type === "video" ? (
                    <video
                      src={closingPreview}
                      muted
                      loop
                      playsInline
                      controls
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={closingPreview}
                      alt="Closing backdrop"
                      className="h-full w-full object-cover"
                    />
                  )
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#E9E0D5]/70">
                    Velvet Burgundy Default Backdrop
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#542E36]/20 bg-white px-4 py-2 text-xs font-medium tracking-wider text-[#542E36] uppercase">
                  {uploadingBg === "closing" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Upload Photo / Video
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleBackgroundUpload("closing", f);
                    }}
                  />
                </label>
                {closing.background_path && (
                  <button
                    type="button"
                    onClick={() => {
                      setClosing({ ...closing, background_path: null });
                      setClosingPreview(null);
                    }}
                    className="text-xs text-rose-700 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Closing Headline
                </label>
                <input
                  type="text"
                  value={closing.headline}
                  onChange={(e) =>
                    setClosing({ ...closing, headline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Personal Message
                </label>
                <textarea
                  rows={3}
                  value={closing.personal_message}
                  onChange={(e) =>
                    setClosing({ ...closing, personal_message: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Our Numbers */}
        <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
          <h2 className="font-serif text-2xl text-[#542E36]">
            Our Numbers (Statistics)
          </h2>
          <p className="mt-1 text-xs text-[#6E6562]">
            Leave a field blank to hide that metric on the public site.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Years Together
              </label>
              <input
                type="number"
                value={stats.years_override ?? ""}
                onChange={(e) =>
                  setStats({
                    ...stats,
                    years_override: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                disabled={stats.auto_calculate_time}
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Days Together
              </label>
              <input
                type="number"
                value={stats.days_override ?? ""}
                onChange={(e) =>
                  setStats({
                    ...stats,
                    days_override: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                disabled={stats.auto_calculate_time}
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Combined Photos &amp; Videos Base
              </label>
              <input
                type="number"
                value={stats.combined_media_base ?? ""}
                onChange={(e) =>
                  setStats({
                    ...stats,
                    combined_media_base: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Trips Label
              </label>
              <input
                type="text"
                value={stats.trips_label ?? ""}
                onChange={(e) =>
                  setStats({ ...stats, trips_label: e.target.value || null })
                }
                placeholder="Countless"
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Memories Label
              </label>
              <input
                type="text"
                value={stats.memories_label ?? ""}
                onChange={(e) =>
                  setStats({ ...stats, memories_label: e.target.value || null })
                }
                placeholder="Countless"
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-xs text-[#292626]">
              <input
                type="checkbox"
                checked={stats.auto_calculate_time}
                onChange={(e) =>
                  setStats({ ...stats, auto_calculate_time: e.target.checked })
                }
                className="h-4 w-4 accent-[#542E36]"
              />
              Auto-calculate years &amp; days live from anniversary date
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#292626]">
              <input
                type="checkbox"
                checked={stats.include_uploaded_in_combined}
                onChange={(e) =>
                  setStats({
                    ...stats,
                    include_uploaded_in_combined: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#542E36]"
              />
              Add live uploaded media count on top of combined base
            </label>
          </div>
        </section>

        {/* 4. Hidden Easter Eggs */}
        <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#C99B9B]" />
              <h2 className="font-serif text-2xl text-[#542E36]">
                Hidden Easter Eggs
              </h2>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={easterEggs.enabled}
                onChange={(e) =>
                  setEasterEggs({ ...easterEggs, enabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#542E36]"
              />
              Enabled
            </label>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Secret Note Title
              </label>
              <input
                type="text"
                value={easterEggs.secret_note_title}
                onChange={(e) =>
                  setEasterEggs({
                    ...easterEggs,
                    secret_note_title: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Secret Note Message
              </label>
              <input
                type="text"
                value={easterEggs.secret_note_body}
                onChange={(e) =>
                  setEasterEggs({
                    ...easterEggs,
                    secret_note_body: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-xs font-medium">
              Random Secret Nicknames / Whispers
            </label>
            <div className="flex flex-wrap gap-2">
              {easterEggs.phrases.map((phrase, idx) => (
                <span
                  key={`${phrase}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C99B9B]/50 bg-[#F8F5F0] px-3 py-1 text-xs text-[#542E36]"
                >
                  {phrase}
                  <button
                    type="button"
                    onClick={() =>
                      setEasterEggs({
                        ...easterEggs,
                        phrases: easterEggs.phrases.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-[#6E6562] hover:text-rose-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-3 flex max-w-sm gap-2">
              <input
                type="text"
                value={newPhrase}
                onChange={(e) => setNewPhrase(e.target.value)}
                placeholder="Add another nickname..."
                className="flex-1 rounded-xl border border-[#542E36]/15 bg-white px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = newPhrase.trim();
                  if (!trimmed) return;
                  setEasterEggs({
                    ...easterEggs,
                    phrases: [...easterEggs.phrases, trimmed],
                  });
                  setNewPhrase("");
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#542E36] px-3.5 py-1.5 text-xs text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>
        </section>

        {/* 5. Private Visitor Password Gate */}
        <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#C99B9B]" />
              <h2 className="font-serif text-2xl text-[#542E36]">
                Private Visitor Password Gate
              </h2>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={visitorGate.enabled}
                onChange={(e) =>
                  setVisitorGate({ ...visitorGate, enabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#542E36]"
              />
              Require Passcode
            </label>
          </div>
          <p className="mt-1 text-xs text-[#6E6562]">
            When enabled, visitors must enter the passcode before viewing the
            website. Verified server-side with salted scrypt hashing and
            HttpOnly signed cookies.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Gate Heading
              </label>
              <input
                type="text"
                value={visitorGate.title}
                onChange={(e) =>
                  setVisitorGate({ ...visitorGate, title: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Gate Subtitle
              </label>
              <input
                type="text"
                value={visitorGate.subtitle}
                onChange={(e) =>
                  setVisitorGate({ ...visitorGate, subtitle: e.target.value })
                }
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Optional Hint
              </label>
              <input
                type="text"
                value={visitorGate.hint}
                onChange={(e) =>
                  setVisitorGate({ ...visitorGate, hint: e.target.value })
                }
                placeholder="Our anniversary date (DDMMYYYY)"
                className="w-full rounded-xl border border-[#542E36]/15 bg-[#F8F5F0]/50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#542E36]/12 bg-[#FBF8F3] p-4">
            <p className="text-xs font-medium text-[#292626]">
              Passcode Status:{" "}
              <span
                className={
                  passcodeConfigured ? "text-emerald-700" : "text-amber-700"
                }
              >
                {passcodeConfigured ? "Configured (Hashed)" : "Not Set Yet"}
              </span>
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="password"
                value={newGatePassword}
                onChange={(e) => setNewGatePassword(e.target.value)}
                placeholder="Enter new passcode (leave empty to clear)"
                className="flex-1 rounded-xl border border-[#542E36]/15 bg-white px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleSavePasscode}
                disabled={savingPasscode}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#542E36] px-5 py-2 text-xs font-medium tracking-wider text-white uppercase hover:bg-[#3D1F26] disabled:opacity-50"
              >
                {savingPasscode && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                {newGatePassword.trim() ? "Update Passcode" : "Clear Passcode"}
              </button>
            </div>
          </div>
        </section>

        {/* 6. Theme / Playback Behavior */}
        <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
          <h2 className="font-serif text-2xl text-[#542E36]">
            Soundtrack Playback Behavior
          </h2>
          <label className="mt-4 inline-flex items-center gap-2 text-sm text-[#292626]">
            <input
              type="checkbox"
              checked={theme.autoplay_music_after_interaction}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  autoplay_music_after_interaction: e.target.checked,
                })
              }
              className="h-4 w-4 accent-[#542E36]"
            />
            Gently begin background music after clicking &ldquo;Open Our
            Story&rdquo; (respects browser policies)
          </label>
        </section>
      </form>

      {/* 7. Background Music Tracks Manager */}
      <section className="rounded-2xl border border-[#542E36]/10 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Music2 className="h-4 w-4 text-[#C99B9B]" />
          <h2 className="font-serif text-2xl text-[#542E36]">
            Background Music Tracks
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6E6562]">
          Upload songs to the private background-music bucket. Visitors can
          play/pause and control volume from the floating soundtrack player.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#542E36]/10 bg-[#FBF8F3] p-4 sm:grid-cols-3">
          <input
            type="text"
            value={newTrackTitle}
            onChange={(e) => setNewTrackTitle(e.target.value)}
            placeholder="Track title (optional)"
            className="rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={newTrackArtist}
            onChange={(e) => setNewTrackArtist(e.target.value)}
            placeholder="Artist name (optional)"
            className="rounded-xl border border-[#542E36]/15 bg-white px-3 py-2 text-xs"
          />
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#542E36] px-4 py-2 text-xs font-medium tracking-wider text-white uppercase hover:bg-[#3D1F26]">
            {uploadingMusic ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{uploadingMusic ? "Uploading..." : "Upload Audio"}</span>
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleMusicUpload(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        <div className="mt-4 space-y-2.5">
          {tracks.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#6E6562]">
              No music tracks uploaded yet.
            </p>
          ) : (
            tracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#542E36]/10 bg-[#F8F5F0]/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#292626]">
                    {track.title}
                  </p>
                  <p className="text-xs text-[#6E6562]">
                    {track.artist || "Soundtrack"} &middot;{" "}
                    {formatBytes(track.file_size)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleTrackActive(track)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                      track.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {track.is_active ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTrack(track)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50"
                    title="Delete track"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
