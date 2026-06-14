"use client";

import { useEffect, useRef, useState } from "react";

const RESULTS = [
  "$0 → $14K/mo 🚀",
  "₹9,600 → ₹4.3L in 2 weeks ✨",
  "$500 → $25K in 30 days 💸",
  "5 clients in 30 days 🎉",
  "₹1,700 → ₹96K in 4 days 🔥",
  "₹35K → ₹18L 📈",
];

export function ProofMarquee() {
  const items = [...RESULTS, ...RESULTS];
  const [fast, setFast] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const onScroll = () => {
      setFast(true);
      clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setFast(false), 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timeout.current);
    };
  }, []);

  return (
    <div className="overflow-hidden border-y-4 border-p-ink bg-p-tangerine py-6">
      <div className={`marquee-track ${fast ? "fast" : ""}`}>
        {items.map((item, i) => (
          <div key={i} className="flex items-center">
            <span className="display-num whitespace-nowrap px-8 text-base font-bold text-p-cream md:text-lg">
              {item}
            </span>
            <span className="text-p-sunbeam" aria-hidden="true">
              ★
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
