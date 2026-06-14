"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { MagneticButton } from "./MagneticButton";
import { FloatingToys } from "./FloatingToys";
import { DoodleArrow } from "./Doodles";
import { popBigConfetti } from "./confetti";

const SPRING = { type: "spring", stiffness: 200, damping: 18 } as const;

const HEADLINE_WORDS = [
  { text: "We", size: "text-5xl sm:text-6xl md:text-7xl" },
  { text: "make", size: "text-5xl sm:text-6xl md:text-7xl" },
  { text: "growth", size: "text-6xl sm:text-7xl md:text-8xl" },
  { text: "feel", size: "text-5xl sm:text-6xl md:text-7xl" },
  { text: "like", size: "text-5xl sm:text-6xl md:text-7xl" },
  { text: "play", size: "text-6xl sm:text-7xl md:text-8xl", highlight: true },
  { text: "—", size: "text-5xl sm:text-6xl md:text-7xl" },
  { text: "and", size: "text-4xl sm:text-5xl md:text-6xl" },
  { text: "hit", size: "text-5xl sm:text-6xl md:text-7xl" },
  { text: "like", size: "text-4xl sm:text-5xl md:text-6xl" },
  { text: "math.", size: "text-5xl sm:text-6xl md:text-7xl" },
];

export function Hero() {
  useEffect(() => {
    const t = setTimeout(() => popBigConfetti(), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <section id="top" className="relative min-h-dvh snap-start overflow-hidden bg-p-cream pt-28">
      {/* Background blobs */}
      <div
        className="absolute -left-32 top-24 h-72 w-72 rounded-full bg-p-mint/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute right-0 top-1/2 h-96 w-96 rounded-full bg-p-bubblegum/30 blur-3xl"
        aria-hidden="true"
      />

      <FloatingToys />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-7rem)] max-w-7xl flex-col justify-center px-6 pb-20 md:px-10">
        <motion.p
          initial={{ opacity: 0, y: 16, rotate: -6 }}
          animate={{ opacity: 1, y: 0, rotate: -3 }}
          transition={{ ...SPRING, delay: 0.1 }}
          className="sticker eyebrow inline-block w-fit bg-p-sunbeam px-4 py-2 text-p-ink"
        >
          ✦ A GROWTH STUDIO, NOT A BORING AGENCY
        </motion.p>

        <h1 className="headline mt-8 flex max-w-4xl flex-wrap items-baseline gap-x-4 gap-y-2 text-p-ink">
          {HEADLINE_WORDS.map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 40, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.2 + i * 0.06 }}
              className={`${word.size} ${
                word.highlight
                  ? "underline-draw in-view font-display italic text-p-tangerine"
                  : ""
              }`}
            >
              {word.text}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0.9 }}
          className="body-copy mt-8 max-w-xl text-base text-p-ink/70 md:text-lg"
        >
          Done-for-you content, ads, and funnels that fill your calendar with
          ready-to-buy calls. You bring the magic on camera. We bring the
          system, the spreadsheets, and the confetti.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 1.0 }}
          className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center"
        >
          <MagneticButton
            href="#apply"
            className="btn-primary body-copy inline-block rounded-full px-8 py-4 text-sm"
          >
            Book a Strategy Call
          </MagneticButton>
          <a
            href="#system"
            className="body-copy text-sm font-semibold text-p-ink/70 underline-offset-4 transition-colors duration-300 hover:text-p-ink underline"
          >
            Peek inside the playground ↓
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 1.15 }}
          className="mt-16 flex items-center gap-2 text-p-ink/50"
        >
          <DoodleArrow className="h-8 w-12 -scale-x-100 text-p-ink/40" />
          <p className="scribble text-2xl">warning: results may cause smiling</p>
        </motion.div>
      </div>
    </section>
  );
}
