"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Reveal } from "./Reveal";

const SNAPS = [
  {
    image: "/case-studies/result-1.jpeg",
    caption: "24 leads at ₹199/lead 🎯",
    note: "live ad account",
    rotate: -4,
    bg: "bg-p-sunbeam",
  },
  {
    image: "/case-studies/result-2.jpeg",
    caption: "30 leads at ₹132/lead 📉",
    note: "CPL keeps dropping",
    rotate: 3,
    bg: "bg-p-mint",
  },
  {
    image: "/case-studies/result-3.jpeg",
    caption: "19 leads at ₹110/lead 🔥",
    note: "and still falling",
    rotate: -2,
    bg: "bg-p-bubblegum",
  },
  {
    image: "/case-studies/calendar-1.jpeg",
    caption: "Calendar, fully booked 📅",
    note: "Monday looking busy",
    rotate: 4,
    bg: "bg-p-tangerine",
  },
  {
    image: "/case-studies/calendar-2.jpeg",
    caption: "Another day, another full calendar 🗓️",
    note: "back-to-back calls",
    rotate: -3,
    bg: "bg-p-sunbeam",
  },
];

export function CaseStudies() {
  return (
    <section className="relative min-h-dvh snap-start flex flex-col items-center justify-center overflow-hidden bg-p-mint/15 px-6 py-20 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="eyebrow text-p-tangerine">Real Screens, Real Results 📲</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-4 max-w-3xl text-3xl text-p-ink sm:text-4xl md:text-5xl">
            Receipts straight from the dashboard.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
          {SNAPS.map((snap, i) => (
            <motion.div
              key={snap.image}
              drag
              dragElastic={0.4}
              dragSnapToOrigin
              initial={{ opacity: 0, y: 30, rotate: snap.rotate }}
              whileInView={{ opacity: 1, y: 0, rotate: snap.rotate }}
              whileDrag={{ scale: 1.08, rotate: 0, zIndex: 20 }}
              whileHover={{ rotate: 0, scale: 1.03 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ type: "spring", stiffness: 200, damping: 18, delay: i * 0.07 }}
              className={`sticker relative cursor-grab bg-p-cream p-2 pb-4 active:cursor-grabbing ${
                i >= 3 ? "col-span-1 hidden sm:block" : ""
              }`}
            >
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl">
                <Image
                  src={snap.image}
                  alt={snap.caption}
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover"
                />
              </div>
              <p className="headline mt-2 text-center text-xs text-p-ink sm:text-sm">
                {snap.caption}
              </p>
              <div
                className={`sticker absolute -right-2 -top-2 rotate-6 px-2 py-0.5 ${snap.bg}`}
              >
                <p className="scribble text-xs text-p-ink sm:text-sm">{snap.note}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
