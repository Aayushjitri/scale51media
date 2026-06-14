"use client";

import confetti from "canvas-confetti";

const PLAYGROUND_COLORS = ["#FF5C39", "#FFC93C", "#3D5AFE", "#16C79A", "#FF8FB1"];

export function popConfetti(originX = 0.5, originY = 0.6) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  confetti({
    particleCount: 60,
    spread: 70,
    startVelocity: 32,
    origin: { x: originX, y: originY },
    colors: PLAYGROUND_COLORS,
    ticks: 180,
  });
}

export function popBigConfetti() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const end = Date.now() + 600;
  (function frame() {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 70,
      origin: { x: 0 },
      colors: PLAYGROUND_COLORS,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 70,
      origin: { x: 1 },
      colors: PLAYGROUND_COLORS,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}
