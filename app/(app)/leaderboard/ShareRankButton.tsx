"use client";

import { useRef, useState } from "react";

export default function ShareRankButton({
  name,
  score,
  tier,
  rank,
  place,
}: {
  name: string;
  score: number;
  tier: string;
  rank: number;
  place: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  async function share() {
    if (busy) return;
    setBusy(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(ref.current!, { scale: 2, backgroundColor: null });

      const blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob) return;

      const text = `I'm ranked #${rank} in ${place} on FaceCard 🏆`;
      const file = new File([blob], "facecard-rank.png", { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, title: "My FaceCard Rank" });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "facecard-rank.png";
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch {
      // user cancelled share / capture failed — silently ignore
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        onClick={share}
        disabled={busy}
        className="w-full py-3 rounded-pill bg-accent text-ink font-bold text-sm text-center shadow-accent active:scale-[0.97] transition-transform disabled:opacity-60"
      >
        {busy ? "Generating…" : "🏆 Share My Rank"}
      </button>

      {/* Off-screen capture target */}
      <div style={{ position: "fixed", left: -9999, top: 0, pointerEvents: "none" }}>
        <div
          ref={ref}
          style={{
            width: 360,
            padding: 32,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            background: "#F7F6F2",
            borderRadius: 24,
            fontFamily: "Inter, Arial, sans-serif",
          }}
        >
          <p style={{ color: "#6B6B6B", fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", margin: 0 }}>
            FaceCard 🏆
          </p>
          <p style={{ color: "#1A1A1A", fontSize: 22, fontWeight: 800, margin: 0 }}>{name}</p>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: 56, fontWeight: 900, lineHeight: 1, color: "#1A1A1A" }}>
              {score}
            </span>
            <span style={{ color: "#6B6B6B", fontSize: 14, fontWeight: 600, textTransform: "capitalize" }}>{tier} tier</span>
          </div>
          <p style={{ color: "#E0B000", fontSize: 16, fontWeight: 700, margin: 0 }}>
            Ranked #{rank} in {place}
          </p>
        </div>
      </div>
    </>
  );
}
