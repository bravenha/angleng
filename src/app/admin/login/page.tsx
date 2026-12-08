"use client";

import { useState, type FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";
  const initialError =
    searchParams.get("error") === "unauthorized"
      ? "This account is not authorized to access the Admin Dashboard."
      : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      const { data: isAdmin } = await supabase.rpc("check_is_admin");
      if (!isAdmin) {
        await supabase.auth.signOut();
        setError(
          "Your account does not have admin privileges for this website."
        );
        setLoading(false);
        return;
      }

      const safeNext =
        nextPath.startsWith("/admin") && !nextPath.startsWith("//")
          ? nextPath
          : "/admin";
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F5F0] px-5 py-16">
      <div className="w-full max-w-md rounded-3xl border border-[#542E36]/12 bg-[#FBF8F3] p-8 shadow-[0_24px_60px_rgba(41,38,38,0.08)] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs tracking-[0.2em] text-[#6E6562] uppercase transition hover:text-[#542E36]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Story
        </Link>

        <div className="mt-8">
          <p className="text-[11px] font-medium tracking-[0.3em] text-[#C99B9B] uppercase">
            4 Years of Us &middot; CMS
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#542E36]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#6E6562]">
            Authorized curators only. Sign in with your Supabase admin account.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-medium tracking-wider text-[#292626] uppercase"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C99B9B]" />
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-[#542E36]/15 bg-white py-3 pr-4 pl-10 text-sm text-[#292626] outline-none focus:border-[#542E36]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium tracking-wider text-[#292626] uppercase"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C99B9B]" />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[#542E36]/15 bg-white py-3 pr-4 pl-10 text-sm text-[#292626] outline-none focus:border-[#542E36]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#542E36] px-6 py-3.5 text-xs font-medium tracking-[0.22em] text-[#F8F5F0] uppercase transition hover:bg-[#3D1F26] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0] text-sm text-[#6E6562]">
          Loading...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
