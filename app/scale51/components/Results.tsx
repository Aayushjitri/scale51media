"use client";

import { motion } from "framer-motion";
import { Reveal, RevealGroup, RevealItem } from "./Reveal";
import { MagneticButton } from "./MagneticButton";

const RESULTS = [
  { figure: "$500 → $25K", detail: "30 days · 5 clients", bg: "bg-p-sunbeam" },
  { figure: "₹5.6K → ₹5.7L", detail: "2 weeks", bg: "bg-p-mint" },
  { figure: "₹1.7K → ₹96K", detail: "4 days", bg: "bg-p-bubblegum" },
  { figure: "₹35K → ₹18L", detail: "ad spend → revenue", bg: "bg-p-bubblegum" },
  { figure: "₹9.6K → ₹10.4L", detail: "10 days", bg: "bg-p-sunbeam" },
  { figure: "$0 → $14K/mo", detail: "6 months", bg: "bg-p-mint" },
];

export function Results() {
  return (
    <section id="results" className="min-h-dvh snap-start flex flex-col items-center justify-center bg-p-cream px-6 py-20 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="eyebrow text-p-tangerine">The Receipts 🧾</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-6 max-w-3xl text-4xl text-p-ink sm:text-5xl md:text-6xl">
            Numbers so good they look made up. <br />
            <span className="italic text-p-tangerine">(They&apos;re not.)</span>
          </h2>
        </Reveal>

        <RevealGroup className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          {RESULTS.map((r) => (
            <RevealItem key={r.figure}>
              <motion.div
                drag
                dragElastic={0.35}
                dragSnapToOrigin
                whileDrag={{ scale: 1.08, rotate: 4, zIndex: 10 }}
                whileHover={{ rotate: -2, scale: 1.02 }}
                className={`sticker cursor-grab p-10 text-center active:cursor-grabbing ${r.bg}`}
              >
                <p className="display-num text-3xl text-p-ink sm:text-4xl">
                  {r.figure}
                </p>
                <p className="body-copy mt-3 text-sm font-semibold uppercase tracking-wide text-p-ink/60">
                  {r.detail}
                </p>
              </motion.div>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.1}>
          <p className="scribble mt-8 text-center text-2xl text-p-ink/50">
            go on, drag one →
          </p>
        </Reveal>

        <Reveal delay={0.18}>
          <div className="mt-16 text-center">
            <MagneticButton
              href="#apply"
              className="btn-primary body-copy inline-block rounded-full px-8 py-4 text-sm"
            >
              Book a Strategy Call
            </MagneticButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
