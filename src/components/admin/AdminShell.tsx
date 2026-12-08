"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Heart,
  Image as ImageIcon,
  Feather,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/chapters", label: "Chapters", icon: BookOpen },
  { href: "/admin/memories", label: "Memories", icon: Heart },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/letters", label: "Love Letters", icon: Feather },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#F5F1EB] text-[#292626]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#542E36]/12 bg-[#3D1F26] text-[#F8F5F0] transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="font-serif text-2xl font-light text-[#F8F5F0]">
              4 Years of Us
            </p>
            <p className="text-[10px] tracking-[0.26em] text-[#C99B9B] uppercase">
              Curator Studio
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#E9E0D5] hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          {ADMIN_LINKS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-[#F8F5F0] text-[#542E36] shadow-sm"
                    : "text-[#E9E0D5]/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate px-2 text-xs text-[#E9E0D5]/70">{userEmail}</p>
          <div className="mt-3 flex flex-col gap-1.5">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#E9E0D5] transition hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#C99B9B]" />
              View Live Story
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-200 transition hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#542E36]/10 bg-[#F8F5F0]/90 px-4 py-3.5 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-[#542E36]/15 bg-white p-2 text-[#542E36]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-xl text-[#542E36]">
            4 Years of Us &middot; Admin
          </span>
          <Link
            href="/"
            target="_blank"
            className="rounded-lg border border-[#542E36]/15 bg-white p-2 text-[#542E36]"
            aria-label="View public site"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
