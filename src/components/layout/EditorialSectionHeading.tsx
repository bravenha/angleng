"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  CINEMATIC_EASE,
  MaskedTextReveal,
} from "@/components/animations/SectionReveal";

interface EditorialSectionHeadingProps {
  sectionNumber?: string;
  eyebrow: string;
  title: string;
  italicAccent?: string;
  subtitle?: string;
  meta?: string[];
  align?: "center" | "left";
  as?: "h1" | "h2";
  className?: string;
}

export function EditorialSectionHeading({
  sectionNumber,
  eyebrow,
  title,
  italicAccent,
  subtitle,
  meta,
  align = "center",
  as = "h1",
  className,
}: EditorialSectionHeadingProps) {
  const prefersReduced = useReducedMotion();
  const isCenter = align === "center";
  const HeadingTag = as;

  return (
    <header
      className={cn(
        "relative",
        isCenter ? "mx-auto max-w-3xl text-center" : "max-w-2xl text-left",
        className
      )}
    >
      {/* Eyebrow + ornamental hairlines + section numeral */}
      <motion.div
        initial={{ opacity: 0, y: prefersReduced ? 0 : 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
        className={cn(
          "flex items-center gap-3",
          isCenter ? "justify-center" : "justify-start"
        )}
      >
        <span className="h-px w-8 bg-[#DFB7B7]/60 sm:w-12" aria-hidden="true" />
        {sectionNumber && (
          <span className="font-serif text-sm italic text-[#DFB7B7]">
            {sectionNumber}
          </span>
        )}
        <span className="text-[11px] font-medium tracking-[0.34em] text-[#DFB7B7] uppercase">
          {eyebrow}
        </span>
        {isCenter && (
          <span className="h-px w-8 bg-[#DFB7B7]/60 sm:w-12" aria-hidden="true" />
        )}
      </motion.div>

      {/* Masked cinematic title reveal */}
      <MaskedTextReveal delay={0.12} duration={0.95} className="mt-4">
        <HeadingTag
          className={cn(
            "font-serif font-light tracking-tight text-[#F8F5F0]",
            as === "h1"
              ? "text-4xl leading-[1.08] sm:text-6xl md:text-7xl"
              : "text-4xl leading-[1.1] sm:text-5xl md:text-6xl"
          )}
        >
          {title}
          {italicAccent && (
            <>
              {" "}
              <span className="italic text-[#DFB7B7]">{italicAccent}</span>
            </>
          )}
        </HeadingTag>
      </MaskedTextReveal>

      {/* Ornamental diamond divider */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.85, delay: 0.24, ease: CINEMATIC_EASE }}
        className={cn(
          "my-6 flex items-center gap-3",
          isCenter ? "mx-auto max-w-[200px] justify-center" : "max-w-[160px]"
        )}
        aria-hidden="true"
      >
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F8F5F0]/25 to-[#DFB7B7]/75" />
        <span className="h-1.5 w-1.5 rotate-45 bg-[#DFB7B7]" />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#F8F5F0]/25 to-[#DFB7B7]/75" />
      </motion.div>

      {/* Subtitle fade-up */}
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: prefersReduced ? 0 : 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.8, delay: 0.32, ease: CINEMATIC_EASE }}
          className={cn(
            "text-sm leading-relaxed text-[#E9E0D5]/85 sm:text-base",
            isCenter && "mx-auto max-w-xl"
          )}
        >
          {subtitle}
        </motion.p>
      )}

      {/* Quiet metadata markers */}
      {meta && meta.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.42, ease: CINEMATIC_EASE }}
          className={cn(
            "mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] tracking-[0.22em] text-[#E9E0D5]/75 uppercase",
            isCenter ? "justify-center" : "justify-start"
          )}
        >
          {meta.map((item, idx) => (
            <span key={item} className="inline-flex items-center gap-5">
              {idx > 0 && (
                <span
                  className="h-1 w-1 rounded-full bg-[#DFB7B7]"
                  aria-hidden="true"
                />
              )}
              <span>{item}</span>
            </span>
          ))}
        </motion.div>
      )}
    </header>
  );
}
