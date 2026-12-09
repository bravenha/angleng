"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Feather, RotateCcw } from "lucide-react";
import type { LoveLetter } from "@/types/database";
import { formatDate } from "@/lib/utils";

export function LoveLetterExperience({ letters }: { letters: LoveLetter[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [revealedChars, setRevealedChars] = useState(0);

  const activeLetter = letters[selectedIndex] ?? null;
  const fullText = activeLetter?.content ?? "";

  useEffect(() => {
    if (!isOpen || !activeLetter) {
      setRevealedChars(0);
      return;
    }

    setRevealedChars(0);
    const total = activeLetter.content.length;
    const step = Math.max(2, Math.ceil(total / 160));
    const interval = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev + step >= total) {
          window.clearInterval(interval);
          return total;
        }
        return prev + step;
      });
    }, 22);

    return () => window.clearInterval(interval);
  }, [isOpen, activeLetter, replayKey]);

  const handleReadAgain = () => {
    setIsOpen(false);
    setTimeout(() => {
      setReplayKey((k) => k + 1);
      setIsOpen(true);
    }, 420);
  };

  if (!activeLetter) {
    return (
      <div className="mx-auto max-w-2xl border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.05] px-8 py-20 text-center backdrop-blur-sm">
        <Feather className="mx-auto h-8 w-8 text-[#DFB7B7]" />
        <h2 className="mt-4 font-serif text-3xl font-light text-[#F8F5F0]">
          A Letter Is Being Written
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#E9E0D5]/80">
          Write and publish your personal love letter from the Admin Dashboard
          and it will arrive here inside a wax-sealed envelope.
        </p>
      </div>
    );
  }

  const isTypingFinished = revealedChars >= fullText.length;

  return (
    <div className="mx-auto max-w-3xl">
      {letters.length > 1 && (
        <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
          {letters.map((letter, idx) => (
            <button
              key={letter.id}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                setIsOpen(false);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wider transition ${
                idx === selectedIndex
                  ? "bg-[#F8F5F0] text-[#3D1F26]"
                  : "border border-[#F8F5F0]/25 bg-[#F8F5F0]/10 text-[#F8F5F0] hover:bg-[#F8F5F0]/20"
              }`}
            >
              {letter.title}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="envelope-closed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24, scale: 0.96 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="group relative w-full max-w-lg cursor-pointer overflow-hidden rounded-2xl border border-[#542E36]/15 bg-[#EFE7DC] p-10 text-center shadow-[0_24px_60px_rgba(84,46,54,0.12)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_32px_70px_rgba(84,46,54,0.18)] sm:p-14"
            >
              {/* Envelope flap triangles */}
              <div
                className="pointer-events-none absolute top-0 left-0 right-0 h-32 border-b border-[#542E36]/10 bg-gradient-to-b from-[#E5D9CA] to-transparent opacity-80"
                style={{
                  clipPath: "polygon(0 0, 50% 100%, 100% 0)",
                }}
              />

              {/* Wax Seal */}
              <div className="relative z-10 mx-auto mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#542E36] text-[#F8F5F0] shadow-lg ring-4 ring-[#542E36]/20 transition-transform duration-500 group-hover:scale-110">
                <span className="font-serif text-xl italic">B&amp;S</span>
              </div>

              <p className="relative z-10 mt-8 text-[11px] font-medium tracking-[0.3em] text-[#6E6562] uppercase">
                Sealed For You
              </p>
              <h2 className="relative z-10 mt-2 font-serif text-3xl text-[#292626] sm:text-4xl">
                {activeLetter.title}
              </h2>
              {activeLetter.published_at && (
                <p className="relative z-10 mt-2 text-xs text-[#6E6562]">
                  {formatDate(activeLetter.published_at)}
                </p>
              )}

              <span className="relative z-10 mt-8 inline-block rounded-full border border-[#542E36]/30 bg-[#F8F5F0]/80 px-6 py-2.5 text-[11px] font-medium tracking-[0.24em] text-[#542E36] uppercase transition group-hover:bg-[#542E36] group-hover:text-[#F8F5F0]">
                Break Seal &amp; Open Letter
              </span>
            </button>
          </motion.div>
        ) : (
          <motion.article
            key={`letter-open-${replayKey}`}
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="paper-surface relative overflow-hidden rounded-2xl border border-[#542E36]/15 px-7 py-12 shadow-[0_24px_70px_rgba(41,38,38,0.1)] sm:px-14 sm:py-16"
          >
            {/* Subtle letter stationery inner border */}
            <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#C99B9B]/25 sm:inset-5" />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#542E36]/10 pb-5">
                <p className="text-[11px] font-medium tracking-[0.28em] text-[#C99B9B] uppercase">
                  A Letter For You
                </p>
                {activeLetter.published_at && (
                  <p className="text-xs text-[#6E6562]">
                    {formatDate(activeLetter.published_at)}
                  </p>
                )}
              </div>

              <h2 className="mt-8 font-serif text-3xl font-light text-[#542E36] sm:text-4xl">
                {activeLetter.title}
              </h2>

              {activeLetter.salutation && (
                <p className="mt-6 font-serif text-xl italic text-[#292626]">
                  {activeLetter.salutation}
                </p>
              )}

              <div
                onClick={() => setRevealedChars(fullText.length)}
                className="mt-6 cursor-pointer whitespace-pre-line font-serif text-lg leading-[1.95] text-[#292626]/90 sm:text-[21px]"
                title={isTypingFinished ? undefined : "Click to reveal full letter"}
              >
                {fullText.slice(0, revealedChars)}
                {!isTypingFinished && (
                  <span className="ml-0.5 inline-block h-5 w-[1.5px] animate-pulse bg-[#542E36] align-middle" />
                )}
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: isTypingFinished ? 1 : 0 }}
                transition={{ duration: 0.8 }}
                className="mt-12 border-t border-[#542E36]/10 pt-8"
              >
                {activeLetter.signature && (
                  <p className="font-hand text-4xl text-[#542E36] sm:text-5xl">
                    {activeLetter.signature}
                  </p>
                )}

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={handleReadAgain}
                    className="inline-flex items-center gap-2 rounded-full border border-[#542E36]/25 bg-white/80 px-5 py-2.5 text-xs font-medium tracking-[0.2em] text-[#542E36] uppercase transition hover:bg-[#542E36] hover:text-[#F8F5F0]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Read Again
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="text-xs tracking-[0.18em] text-[#6E6562] uppercase transition hover:text-[#542E36]"
                  >
                    Fold Back Into Envelope
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
