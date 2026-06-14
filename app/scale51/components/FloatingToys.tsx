"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const TOYS = [
  { emoji: "🚀", bg: "bg-p-tangerine", top: "8%", left: "62%", size: "text-4xl", duration: 4 },
  { emoji: "📊", bg: "bg-p-bubblegum", top: "32%", left: "80%", size: "text-3xl", duration: 4.6 },
  { emoji: "🪙", bg: "bg-p-sunbeam", top: "58%", left: "60%", size: "text-2xl", duration: 5.2 },
  { emoji: "💖", bg: "bg-p-mint", top: "12%", left: "84%", size: "text-2xl", duration: 5.8 },
  { emoji: "✨", bg: "bg-p-tangerine", top: "70%", left: "78%", size: "text-3xl", duration: 6.4 },
];

export function FloatingToys() {
  const [reduced, setReduced] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const px = useTransform(sx, (v) => v * 24);
  const py = useTransform(sy, (v) => v * 24);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);

    if (mq.matches) return;
    const onMove = (e: MouseEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 hidden md:block"
      style={reduced ? {} : { x: px, y: py }}
      aria-hidden="true"
    >
      {TOYS.map((toy, i) => (
        <motion.div
          key={i}
          className={`sticker absolute flex h-16 w-16 items-center justify-center ${toy.bg} ${toy.size} shadow-lg`}
          style={{ top: toy.top, left: toy.left } as CSSProperties}
          animate={reduced ? {} : { y: [0, -16, 0], rotate: [-4, 4, -4] }}
          transition={
            reduced ? {} : { duration: toy.duration, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {toy.emoji}
        </motion.div>
      ))}
    </motion.div>
  );
}
