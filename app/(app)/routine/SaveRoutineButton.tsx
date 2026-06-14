"use client";

import { useEffect, useState } from "react";
import { BookmarkIcon as BookmarkOutline } from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolid } from "@heroicons/react/24/solid";

const STORAGE_KEY = "sundarification-routine-saved";

export default function SaveRoutineButton() {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  function toggle() {
    const next = !saved;
    setSaved(next);
    if (next) {
      localStorage.setItem(STORAGE_KEY, "1");
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  const Icon = saved ? BookmarkSolid : BookmarkOutline;

  return (
    <button
      onClick={toggle}
      className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-pill text-xs font-semibold transition-all active:scale-[0.97] ${
        saved
          ? "bg-accent text-ink shadow-accent"
          : "bg-surface shadow-card text-ink"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {saved ? "Saved" : "Save"}
    </button>
  );
}
