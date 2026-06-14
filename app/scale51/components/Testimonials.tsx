"use client";

import { motion } from "framer-motion";
import { Reveal } from "./Reveal";
import { DoodleArrow } from "./Doodles";

const POLAROIDS = [
  {
    youtubeId: "G5q1jVVTXFc",
    caption: "New student success 🎉",
    note: "this one made our day!",
    rotate: -6,
    bg: "bg-p-sunbeam",
  },
  {
    youtubeId: "j1vt7PYyc-k",
    caption: "Client win 🔥",
    note: "go on, drag me too",
    rotate: 5,
    bg: "bg-p-mint",
  },
  {
    youtubeId: null,
    caption: "Your story here",
    note: "case study coming soon",
    rotate: -3,
    bg: "bg-p-bubblegum",
  },
];

export function Testimonials() {
  return (
    <section className="relative min-h-dvh snap-start flex flex-col items-center justify-center overflow-hidden bg-p-sunbeam/15 px-6 py-20 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="eyebrow text-p-tangerine">Love Notes 💌</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-6 max-w-3xl text-4xl text-p-ink sm:text-5xl md:text-6xl">
            Don&apos;t take our word for it. Take theirs.
          </h2>
        </Reveal>

        <div className="mt-20 grid grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-3 md:gap-16">
          {POLAROIDS.map((card, i) => (
            <motion.div
              key={i}
              drag
              dragElastic={0.4}
              dragSnapToOrigin
              initial={{ opacity: 0, y: 40, rotate: card.rotate }}
              whileInView={{ opacity: 1, y: 0, rotate: card.rotate }}
              whileDrag={{ scale: 1.06, rotate: 0, zIndex: 20 }}
              whileHover={{ rotate: 0, scale: 1.03 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ type: "spring", stiffness: 200, damping: 18, delay: i * 0.1 }}
              className="sticker relative cursor-grab bg-p-cream p-4 pb-6 active:cursor-grabbing"
            >
              <div className="aspect-[9/16] w-full overflow-hidden rounded-2xl bg-p-ink">
                {card.youtubeId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${card.youtubeId}`}
                    title={card.caption}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="text-5xl">📸</span>
                  </div>
                )}
              </div>
              <p className="headline mt-4 text-center text-lg text-p-ink">
                {card.caption}
              </p>
              <div
                className={`sticker absolute -right-4 -top-4 rotate-6 px-3 py-1 ${card.bg}`}
              >
                <p className="scribble text-lg text-p-ink">{card.note}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-12 flex items-center justify-center gap-2 text-p-ink/40">
            <DoodleArrow className="h-8 w-12 text-p-ink/30" />
            <p className="scribble text-2xl">drag these around too</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
