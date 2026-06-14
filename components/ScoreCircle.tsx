"use client";

import { motion } from "framer-motion";

export default function ScoreCircle({
  value,
  max = 10,
  size = 80,
  strokeWidth = 8,
  display,
}: {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  display?: string;
}) {
  const pct = Math.max(0, Math.min(1, value / max));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#EBEBEB" strokeWidth={strokeWidth} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#F5C518"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - pct) }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-bold text-ink" style={{ fontSize: size * 0.32 }}>
          {display ?? Math.round(value * 10) / 10}
        </span>
      </div>
    </div>
  );
}
