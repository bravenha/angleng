"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, Loader2 } from "lucide-react";

export function UnlockForm({
  nextPath,
  hint,
}: {
  nextPath: string;
  hint?: string;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/gate/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        setError(data.error || "Incorrect passcode.");
        setLoading(false);
        return;
      }

      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Could not connect to verify passcode. Please try again.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      <div className="relative">
        <Lock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#C99B9B]" />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter private passcode"
          required
          autoFocus
          className="w-full rounded-full border border-[#E9E0D5]/30 bg-white/10 py-3.5 pr-5 pl-11 text-sm text-[#F8F5F0] placeholder:text-[#E9E0D5]/55 focus:border-[#C99B9B] focus:outline-none"
        />
      </div>

      {hint && (
        <p className="text-xs italic text-[#E9E0D5]/70">Hint: {hint}</p>
      )}

      {error && (
        <p className="rounded-xl border border-rose-300/30 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F8F5F0] px-6 py-3.5 text-xs font-medium tracking-[0.24em] text-[#542E36] uppercase transition hover:bg-[#E9E0D5] disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <span>Unlock Our Story</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
