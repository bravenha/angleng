"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import type { GeneralSettings } from "@/types/database";
import { cn } from "@/lib/utils";
import { useEasterEgg } from "@/components/animations/EasterEggProvider";

const NAV_LINKS = [
  { href: "/", label: "Story" },
  { href: "/chapters", label: "Journey" },
  { href: "/gallery", label: "Gallery" },
  { href: "/memories", label: "Special Moments" },
  { href: "/letter", label: "Letter" },
];

export function Navbar({ general }: { general: GeneralSettings }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { triggerEasterEgg } = useEasterEgg();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-500",
          scrolled
            ? "border-b border-[#F8F5F0]/12 bg-[#361A21]/90 py-3.5 shadow-[0_10px_30px_rgba(24,10,13,0.28)] backdrop-blur-md"
            : "bg-gradient-to-b from-[#2B1419]/45 to-transparent py-5"
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="font-serif text-xl font-normal tracking-wide text-[#F8F5F0] transition hover:text-[#E9E0D5] sm:text-2xl"
            >
              {general.partner_one}
            </Link>
            <button
              type="button"
              onClick={() => triggerEasterEgg()}
              title="A quiet secret"
              className="cursor-pointer font-serif text-xl italic text-[#DFB7B7] transition hover:scale-110 hover:text-[#F8F5F0] sm:text-2xl"
              aria-label="Reveal hidden note"
            >
              &amp;
            </button>
            <Link
              href="/"
              className="font-serif text-xl font-normal tracking-wide text-[#F8F5F0] transition hover:text-[#E9E0D5] sm:text-2xl"
            >
              {general.partner_two}
            </Link>
          </div>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative text-xs font-medium tracking-[0.2em] uppercase transition-colors",
                    active
                      ? "text-[#F8F5F0]"
                      : "text-[#E9E0D5]/75 hover:text-[#F8F5F0]"
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-1.5 left-0 right-0 h-[1.5px] bg-[#DFB7B7]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F5F0]/22 bg-[#3D1F26]/75 text-[#F8F5F0] backdrop-blur-sm md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 top-[68px] z-40 border-b border-[#F8F5F0]/14 bg-[#361A21]/97 px-6 py-6 shadow-2xl backdrop-blur-lg md:hidden"
          >
            <nav className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "border-b border-[#F8F5F0]/12 pb-3 font-serif text-2xl transition",
                      active ? "text-[#DFB7B7]" : "text-[#F8F5F0]/90"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
