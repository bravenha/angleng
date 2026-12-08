"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, RefreshCw } from "lucide-react";
import type { EasterEggSettings } from "@/types/database";

interface EasterEggContextValue {
  triggerEasterEgg: (specificPhrase?: string) => void;
  enabled: boolean;
}

const EasterEggContext = createContext<EasterEggContextValue>({
  triggerEasterEgg: () => {},
  enabled: false,
});

export function useEasterEgg() {
  return useContext(EasterEggContext);
}

interface ConfettiPiece {
  id: number;
  x: number;
  delay: number;
  color: string;
  rotation: number;
  size: number;
}

const CONFETTI_COLORS = ["#C99B9B", "#542E36", "#E9E0D5", "#D8B4A0", "#9E6B73"];

export function EasterEggProvider({
  config,
  children,
}: {
  config: EasterEggSettings;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [phrase, setPhrase] = useState<string>("");
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  const pickRandomPhrase = useCallback(
    (exclude?: string) => {
      const list = config.phrases.filter((p) => p.trim().length > 0);
      if (list.length === 0) return "4 Years of Us";
      if (list.length === 1) return list[0];
      const pool = exclude ? list.filter((item) => item !== exclude) : list;
      const source = pool.length > 0 ? pool : list;
      return source[Math.floor(Math.random() * source.length)];
    },
    [config.phrases]
  );

  const spawnConfetti = useCallback(() => {
    const pieces: ConfettiPiece[] = Array.from({ length: 22 }, (_, i) => ({
      id: Date.now() + i,
      x: (Math.random() - 0.5) * 320,
      delay: Math.random() * 0.18,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * 360,
      size: 6 + Math.random() * 5,
    }));
    setConfetti(pieces);
  }, []);

  const triggerEasterEgg = useCallback(
    (specificPhrase?: string) => {
      if (!config.enabled) return;
      setPhrase(specificPhrase || pickRandomPhrase(phrase));
      spawnConfetti();
      setOpen(true);
    },
    [config.enabled, pickRandomPhrase, phrase, spawnConfetti]
  );

  return (
    <EasterEggContext.Provider value={{ triggerEasterEgg, enabled: config.enabled }}>
      {children}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#292626]/60 p-4 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="paper-surface relative w-full max-w-md overflow-hidden rounded-2xl border border-[#C99B9B]/40 p-8 text-center shadow-2xl"
            >
              {/* Gentle confetti burst */}
              <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-center overflow-visible">
                {confetti.map((piece) => (
                  <motion.span
                    key={piece.id}
                    initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0.8 }}
                    animate={{
                      opacity: [1, 1, 0],
                      x: piece.x,
                      y: [0, -70 - Math.random() * 40, 120],
                      rotate: piece.rotation + 240,
                      scale: [0.9, 1.1, 0.6],
                    }}
                    transition={{
                      duration: 1.5,
                      delay: piece.delay,
                      ease: "easeOut",
                    }}
                    style={{
                      width: piece.size,
                      height: piece.size,
                      backgroundColor: piece.color,
                    }}
                    className="absolute rounded-full"
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute top-4 right-4 rounded-full p-2 text-[#6E6562] transition hover:bg-[#E9E0D5]/70 hover:text-[#292626]"
                aria-label="Close secret note"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#542E36]/10 text-[#542E36]">
                <Sparkles className="h-4 w-4" />
              </div>

              <p className="text-[11px] font-medium tracking-[0.28em] text-[#542E36]/75 uppercase">
                {config.secret_note_title || "Secret Whisper"}
              </p>

              <motion.p
                key={phrase}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 font-hand text-5xl text-[#542E36] sm:text-6xl"
              >
                &ldquo;{phrase}&rdquo;
              </motion.p>

              <p className="mt-4 text-sm leading-relaxed text-[#6E6562]">
                {config.secret_note_body}
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPhrase(pickRandomPhrase(phrase));
                    spawnConfetti();
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#542E36]/25 bg-white/75 px-4 py-2 text-xs font-medium tracking-wider text-[#542E36] uppercase transition hover:border-[#542E36] hover:bg-[#542E36] hover:text-[#F8F5F0]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Another Whisper
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </EasterEggContext.Provider>
  );
}
