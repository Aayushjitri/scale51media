"use client";

import { motion } from "framer-motion";
import { Reveal } from "./Reveal";
import { MagneticButton } from "./MagneticButton";
import { popConfetti } from "./confetti";

export function FinalCTA() {
  return (
    <section
      id="apply"
      className="relative min-h-dvh snap-start flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-p-tangerine to-p-bubblegum px-6 py-20 text-center md:px-10"
    >
      <div className="mx-auto max-w-3xl">
        <motion.div
          onMouseEnter={() => popConfetti(0.5, 0.4)}
          animate={{ y: [0, -10, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-p-cream text-4xl shadow-lg"
        >
          👋
        </motion.div>

        <Reveal>
          <h2 className="headline text-4xl text-p-cream sm:text-5xl md:text-6xl">
            Wanna build something your competitors will hate? 😈
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="body-copy mx-auto mt-8 max-w-xl text-base text-p-cream/85 md:text-lg">
            We take four partners a quarter because we go all in. If
            you&apos;re a coach, consultant, or creator ready to actually
            scale — let&apos;s play.
          </p>
        </Reveal>
        <Reveal delay={0.16}>
          <div className="mt-12">
            <MagneticButton
              href="#"
              className="btn-primary body-copy inline-block rounded-full bg-p-cream text-p-ink px-10 py-5 text-sm shadow-none"
            >
              Apply to Work With Scale51 →
            </MagneticButton>
          </div>
        </Reveal>
        <Reveal delay={0.22}>
          <p className="eyebrow mt-8 text-p-cream/70">
            By application only · Free strategy call · Big-smile guarantee
          </p>
        </Reveal>
      </div>
    </section>
  );
}
