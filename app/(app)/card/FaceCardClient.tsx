"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ChartBarIcon } from "@heroicons/react/24/outline";
import BottomNav from "@/components/BottomNav";

// ── Types ──────────────────────────────────────────────────────────────────

type Tier = "bronze" | "silver" | "gold" | "elite";

type Analysis = {
  face_shape: string;
  structure_score: number;
  skin_score: number | null;
  jawline_score: number;
  symmetry_score: number;
  eye_spacing_score: number;
};

// ── Score helpers ──────────────────────────────────────────────────────────

function toFifa(val: number) {
  return Math.round(Math.max(1, Math.min(99, val * 9.9)));
}

function calcOverall(a: Analysis): number {
  const s = a.structure_score ?? 5;
  const sk = a.skin_score ?? s;
  return Math.round(Math.max(50, Math.min(99, (s * 0.6 + sk * 0.4) * 9.9)));
}

function getTier(score: number): Tier {
  if (score >= 85) return "elite";
  if (score >= 75) return "gold";
  if (score >= 65) return "silver";
  return "bronze";
}

function calcTargets(a: Analysis): number[] {
  const avg4 =
    (a.jawline_score + a.symmetry_score + (a.skin_score ?? a.structure_score) + a.eye_spacing_score) / 4;
  return [
    toFifa(a.skin_score ?? a.structure_score), // SKIN
    toFifa(a.symmetry_score),                  // SYM
    65,                                        // HAIR (default)
    toFifa(a.jawline_score),                   // JAW
    65,                                        // BEARD (default)
    toFifa(avg4),                              // GRM
  ];
}

// ── Tier visual config ─────────────────────────────────────────────────────

const TIER = {
  bronze: {
    cardBg:   "linear-gradient(160deg,#8B4513 0%,#CD853F 40%,#A0522D 70%,#6B3310 100%)",
    frameBg:  "linear-gradient(135deg,#CD853F,#8B4513,#CD853F)",
    photoFade:"#7A3810",
    text:     "#3B1A00",
    sub:      "rgba(59,26,0,0.55)",
    divider:  "rgba(59,26,0,0.28)",
    shadow:   "0 12px 36px rgba(0,0,0,0.55)",
  },
  silver: {
    cardBg:   "linear-gradient(160deg,#A8A8A8 0%,#E0E0E0 35%,#C4C4C4 65%,#9E9E9E 100%)",
    frameBg:  "linear-gradient(135deg,#E0E0E0,#9E9E9E,#E0E0E0)",
    photoFade:"#9E9E9E",
    text:     "#303030",
    sub:      "rgba(48,48,48,0.55)",
    divider:  "rgba(48,48,48,0.22)",
    shadow:   "0 12px 36px rgba(0,0,0,0.45)",
  },
  gold: {
    cardBg:   "linear-gradient(160deg,#C8A84B 0%,#F5D680 25%,#E8C547 50%,#D4A820 70%,#B8860B 100%)",
    frameBg:  "linear-gradient(135deg,#FFD700,#B8860B,#FFD700)",
    photoFade:"#9E7010",
    text:     "#3D2B00",
    sub:      "rgba(61,43,0,0.55)",
    divider:  "rgba(61,43,0,0.22)",
    shadow:   "0 0 22px rgba(255,215,0,0.22),0 16px 40px rgba(0,0,0,0.55)",
  },
  elite: {
    cardBg:   "linear-gradient(160deg,#0A0A0A 0%,#1A1A1A 40%,#0F0F0F 70%,#0A0A0A 100%)",
    frameBg:  "linear-gradient(135deg,#FFD700,#8B6914,#FFD700,#8B6914)",
    photoFade:"#080808",
    text:     "#FFD700",
    sub:      "rgba(255,215,0,0.5)",
    divider:  "rgba(255,215,0,0.22)",
    shadow:   "0 0 40px rgba(255,215,0,0.28),0 20px 60px rgba(0,0,0,0.85)",
  },
} as const;

// ── Background textures ────────────────────────────────────────────────────

function Texture({ tier }: { tier: Tier }) {
  const base: React.CSSProperties = {
    position: "absolute", inset: 0, width: "100%", height: "100%",
    pointerEvents: "none", zIndex: 0,
  };

  if (tier === "bronze") return (
    <svg style={base} aria-hidden="true">
      <defs>
        <pattern id="bp" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#3B1A00" strokeWidth="1.5" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bp)" opacity="0.12" />
    </svg>
  );

  if (tier === "silver") return (
    <svg style={base} aria-hidden="true">
      <defs>
        <pattern id="sp" width="22" height="22" patternUnits="userSpaceOnUse">
          <polygon points="11,0 22,11 11,22 0,11" fill="none" stroke="#303030" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#sp)" opacity="0.1" />
    </svg>
  );

  if (tier === "gold") return (
    <svg style={base} aria-hidden="true">
      <defs>
        <pattern id="gp" width="40" height="40" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="20" y2="20" stroke="#8B6914" strokeWidth="0.5" opacity="0.7" />
          <line x1="40" y1="0" x2="20" y2="20" stroke="#8B6914" strokeWidth="0.5" opacity="0.7" />
          <line x1="0" y1="40" x2="20" y2="20" stroke="#8B6914" strokeWidth="0.5" opacity="0.7" />
          <line x1="40" y1="40" x2="20" y2="20" stroke="#8B6914" strokeWidth="0.5" opacity="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#gp)" opacity="0.22" />
    </svg>
  );

  // elite — crystal shards
  return (
    <svg
      style={{ ...base, width: 320, height: 480 }}
      viewBox="0 0 320 480"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polygon points="0,0 140,0 80,90 0,60"       fill="rgba(22,22,22,0.7)"  stroke="rgba(255,215,0,0.2)"  strokeWidth="0.6" />
      <polygon points="140,0 320,0 320,70 210,50"   fill="rgba(18,18,18,0.6)"  stroke="rgba(255,215,0,0.15)" strokeWidth="0.6" />
      <polygon points="0,60 80,90 60,200 0,210"     fill="rgba(16,16,16,0.5)"  stroke="rgba(255,215,0,0.12)" strokeWidth="0.6" />
      <polygon points="80,90 210,50 280,150 120,170" fill="rgba(28,28,28,0.4)" stroke="rgba(255,215,0,0.18)" strokeWidth="0.6" />
      <polygon points="320,70 320,210 240,230 280,150" fill="rgba(20,20,20,0.5)" stroke="rgba(255,215,0,0.12)" strokeWidth="0.6" />
      <polygon points="0,340 90,310 80,430 0,460"   fill="rgba(18,18,18,0.6)"  stroke="rgba(255,215,0,0.18)" strokeWidth="0.6" />
      <polygon points="90,310 230,330 200,450 80,430" fill="rgba(22,22,22,0.5)" stroke="rgba(255,215,0,0.12)" strokeWidth="0.6" />
      <polygon points="230,330 320,300 320,460 200,450" fill="rgba(16,16,16,0.6)" stroke="rgba(255,215,0,0.18)" strokeWidth="0.6" />
      <line x1="160" y1="0"   x2="0"   y2="250" stroke="rgba(255,215,0,0.05)" strokeWidth="1.5" />
      <line x1="280" y1="0"   x2="60"  y2="480" stroke="rgba(255,215,0,0.04)" strokeWidth="1" />
      <line x1="320" y1="80"  x2="100" y2="480" stroke="rgba(255,215,0,0.04)" strokeWidth="1" />
    </svg>
  );
}

// ── Stat row ───────────────────────────────────────────────────────────────

function StatRow({ num, label, color, sub }: { num: number; label: string; color: string; sub: string }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
      <span style={{
        fontSize: 22, fontWeight: 900, fontStyle: "italic",
        color, lineHeight: 1, letterSpacing: -0.5,
        minWidth: 30, fontVariantNumeric: "tabular-nums",
        fontFamily: "'Arial Black','Impact',sans-serif",
      }}>
        {num}
      </span>
      <span style={{
        fontSize: 10, fontWeight: 700, letterSpacing: 1.5,
        color: sub, lineHeight: 1,
        fontFamily: "Arial,sans-serif",
      }}>
        {label}
      </span>
    </div>
  );
}

// ── Photo placeholder ──────────────────────────────────────────────────────

function PhotoPlaceholder({ tier }: { tier: Tier }) {
  const bg =
    tier === "elite"  ? "#1a1a1a" :
    tier === "gold"   ? "#c8a84b" :
    tier === "silver" ? "#c0c0c0" : "#8b4513";
  return (
    <div style={{
      width: "100%", height: "100%",
      background: `linear-gradient(180deg,${bg}88 0%,${bg} 100%)`,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <span style={{ fontSize: 80, opacity: 0.25 }}>👤</span>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

export default function FaceCardClient({
  analysis,
  photoUrl,
  userName,
}: {
  analysis: Analysis | null;
  photoUrl: string | null;
  userName: string;
}) {
  const [photoData, setPhotoData]   = useState<string | null>(null);
  const [flipped,   setFlipped]     = useState(false);
  const [counting,  setCounting]    = useState(false);
  const [stats,     setStats]       = useState([0, 0, 0, 0, 0, 0]);
  const [shimmer,   setShimmer]     = useState(false);
  const [toast,     setToast]       = useState("");
  const captureRef = useRef<HTMLDivElement>(null);

  // Convert photo URL → data URL so html2canvas doesn't hit CORS
  useEffect(() => {
    if (!photoUrl) return;
    fetch(photoUrl)
      .then((r) => r.blob())
      .then(
        (blob) =>
          new Promise<string>((res) => {
            const reader = new FileReader();
            reader.onloadend = () => res(reader.result as string);
            reader.readAsDataURL(blob);
          })
      )
      .then(setPhotoData)
      .catch(() => {});
  }, [photoUrl]);

  // Animate on mount
  useEffect(() => {
    const t1 = setTimeout(() => setFlipped(true), 80);
    const t2 = setTimeout(() => {
      setShimmer(true);
      setTimeout(() => setShimmer(false), 950);
    }, 720);
    const t3 = setTimeout(() => setCounting(true), 900);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Count-up stats
  useEffect(() => {
    if (!counting || !analysis) return;
    const targets = calcTargets(analysis);
    const dur = 600;
    const start = performance.now();
    function tick(now: number) {
      const p = Math.min((now - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3); // ease-out cubic
      setStats(targets.map((t) => Math.round(t * e)));
      if (p < 1) requestAnimationFrame(tick);
      else setStats([...targets]);
    }
    requestAnimationFrame(tick);
  }, [counting, analysis]);

  // ── No analysis ────────────────────────────────────────────────────────────

  if (!analysis) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 bg-cream">
        <div className="flex flex-col items-center gap-5 text-center max-w-xs bg-surface rounded-card shadow-card p-8">
          <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center">
            <ChartBarIcon className="w-7 h-7 text-accent-dark" />
          </div>
          <p className="heading-s">No analysis found</p>
          <p className="text-sm text-muted">Run a face analysis first to generate your FaceCard.</p>
          <Link href="/upload" className="px-6 py-3 rounded-pill bg-accent text-ink font-bold text-sm shadow-accent active:scale-[0.97] transition-transform">
            Scan Now →
          </Link>
        </div>
        <BottomNav />
      </main>
    );
  }

  const overall   = calcOverall(analysis);
  const tier      = getTier(overall);
  const c         = TIER[tier];
  const firstName = userName.split(" ")[0].toUpperCase().slice(0, 10);
  const [skinStat, symStat, hairStat, jawStat, beardStat, grmStat] = stats;

  // ── Download ───────────────────────────────────────────────────────────────

  async function downloadCard() {
    if (!captureRef.current) return;
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(captureRef.current, {
        useCORS: true,
        allowTaint: false,
        scale: 2,
        backgroundColor: null,
        logging: false,
      });
      const a = document.createElement("a");
      a.download = `facecard-${firstName.toLowerCase()}-${overall}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch {
      flash("Download failed — try again.");
    }
  }

  // ── Share ──────────────────────────────────────────────────────────────────

  async function shareCard() {
    if (!captureRef.current) return;
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(captureRef.current, {
        useCORS: true, allowTaint: false, scale: 2, backgroundColor: null, logging: false,
      });
      canvas.toBlob(async (blob) => {
        if (!blob) { flash("Could not generate image."); return; }
        try {
          const file = new File([blob], "facecard.png", { type: "image/png" });
          if (navigator.share && navigator.canShare?.({ files: [file] })) {
            await navigator.share({ files: [file], title: `My FaceCard — ${overall} OVR` });
          } else {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            flash("Card copied to clipboard!");
          }
        } catch {
          flash("Share not supported on this browser.");
        }
      });
    } catch {
      flash("Share failed — try again.");
    }
  }

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "28px 16px 120px", background: "#0F0F0F", gap: 28,
    }}>
      {/* ── Capture target (frame + card) ── */}
      <div ref={captureRef} style={{ display: "inline-block", lineHeight: 0, position: "relative" }}>
        {/* Gradient border / outer frame */}
        <div style={{
          padding: tier === "elite" ? 3 : 2,
          borderRadius: 22,
          background: c.frameBg,
          boxShadow: c.shadow,
          position: "relative",
        }}>
          {/* Card */}
          <div style={{
            width: 320,
            height: 480,
            borderRadius: 18,
            position: "relative",
            overflow: "hidden",
            background: c.cardBg,
            transition: "transform 0.75s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.4s ease",
            transform: flipped
              ? "perspective(1200px) rotateY(0deg)"
              : "perspective(1200px) rotateY(-90deg)",
            opacity: flipped ? 1 : 0,
          }}>
            {/* Background texture */}
            <Texture tier={tier} />

            {/* Gold diagonal slash */}
            {tier === "gold" && (
              <div style={{
                position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2,
                background:
                  "linear-gradient(135deg,transparent 41%,rgba(190,155,15,0.1) 43%,transparent 45%)",
              }} />
            )}

            {/* Elite ambient glow */}
            {tier === "elite" && (
              <div style={{
                position: "absolute", top: 40, left: "50%",
                transform: "translateX(-50%)",
                width: 240, height: 240, borderRadius: "50%",
                background: "radial-gradient(circle,rgba(255,140,0,0.1) 0%,transparent 70%)",
                pointerEvents: "none", zIndex: 1,
              }} />
            )}

            {/* ── Photo area ── */}
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0,
              height: 268, overflow: "hidden", zIndex: 3,
            }}>
              {photoData ? (
                <img
                  src={photoData}
                  alt="Face"
                  style={{
                    width: "100%", height: "100%",
                    objectFit: "cover", objectPosition: "center 8%",
                  }}
                />
              ) : (
                <PhotoPlaceholder tier={tier} />
              )}
              {/* Gradient fade bottom of photo into card bg */}
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0,
                height: 148,
                background: `linear-gradient(to bottom,transparent,${c.photoFade})`,
                pointerEvents: "none",
              }} />
              {/* Score backing gradient */}
              <div style={{
                position: "absolute", top: 0, left: 0,
                width: 130, height: 120,
                background: "radial-gradient(ellipse at top left,rgba(0,0,0,0.25) 0%,transparent 75%)",
                pointerEvents: "none",
              }} />
            </div>

            {/* ── Score block ── */}
            <div style={{
              position: "absolute", top: 13, left: 13, zIndex: 10,
              display: "flex", flexDirection: "column", gap: 1,
            }}>
              <span style={{
                fontSize: 54, fontWeight: 900, fontStyle: "italic",
                color: c.text, lineHeight: 1, letterSpacing: -3,
                fontFamily: "'Arial Black','Impact',sans-serif",
                textShadow: tier === "elite"
                  ? "0 0 20px rgba(255,215,0,0.35),0 2px 6px rgba(0,0,0,0.6)"
                  : "0 2px 6px rgba(0,0,0,0.35)",
              }}>
                {overall}
              </span>
              <span style={{
                fontSize: 16, fontWeight: 800, color: c.text,
                letterSpacing: 1.5, marginTop: 2,
                fontFamily: "Arial,sans-serif",
                textShadow: "0 1px 4px rgba(0,0,0,0.3)",
              }}>
                {analysis.face_shape.toUpperCase()}
              </span>
            </div>

            {/* ── Elite badge ── */}
            {tier === "elite" && (
              <div style={{ position: "absolute", top: 14, right: 14, zIndex: 10 }}>
                <div style={{
                  padding: "3px 9px",
                  background: "linear-gradient(135deg,#FFD700,#FFA500)",
                  borderRadius: 5, fontSize: 9, fontWeight: 900,
                  letterSpacing: 2.5, color: "#0A0A0A",
                  fontFamily: "Arial,sans-serif",
                  boxShadow: "0 2px 8px rgba(255,215,0,0.45)",
                }}>
                  ELITE
                </div>
              </div>
            )}

            {/* ── Lower section ── */}
            <div style={{
              position: "absolute", top: 268, left: 0, right: 0, bottom: 0,
              display: "flex", flexDirection: "column",
              padding: "7px 15px 9px", zIndex: 5,
            }}>
              {/* Name */}
              <div style={{
                fontSize: 27, fontWeight: 900, fontStyle: "italic",
                color: c.text, textAlign: "center", letterSpacing: -0.5,
                lineHeight: 1, marginBottom: 6,
                fontFamily: "'Arial Black','Impact',sans-serif",
                textShadow: tier === "elite"
                  ? "0 0 14px rgba(255,215,0,0.25)"
                  : "none",
              }}>
                {firstName}
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: c.divider, marginBottom: 8 }} />

              {/* Stats */}
              <div style={{ display: "flex", flex: 1, gap: 0 }}>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <StatRow num={skinStat}  label="SKIN"  color={c.text} sub={c.sub} />
                  <StatRow num={symStat}   label="SYM"   color={c.text} sub={c.sub} />
                  <StatRow num={hairStat}  label="HAIR"  color={c.text} sub={c.sub} />
                </div>
                <div style={{ width: 1, background: c.divider, margin: "0 10px" }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <StatRow num={jawStat}   label="JAW"   color={c.text} sub={c.sub} />
                  <StatRow num={beardStat} label="BEARD" color={c.text} sub={c.sub} />
                  <StatRow num={grmStat}   label="GRM"   color={c.text} sub={c.sub} />
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: c.divider, margin: "7px 0 7px" }} />

              {/* Bottom badges */}
              <div style={{
                display: "flex", alignItems: "center",
                justifyContent: "center", gap: 11,
              }}>
                <span style={{ fontSize: 17, lineHeight: 1 }}>🇮🇳</span>
                <div style={{ width: 1, height: 14, background: c.divider }} />
                <div style={{
                  width: 25, height: 25, borderRadius: "50%",
                  border: `1.5px solid ${c.divider}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 8, fontWeight: 900, color: c.text, letterSpacing: 0.5,
                  fontFamily: "Arial,sans-serif",
                }}>
                  FC
                </div>
                <div style={{ width: 1, height: 14, background: c.divider }} />
                <span style={{
                  fontSize: 8, fontWeight: 900, letterSpacing: 2.5,
                  color: c.sub, fontFamily: "Arial,sans-serif",
                }}>
                  FACECARD
                </span>
              </div>
            </div>

            {/* Elite inner border accent */}
            {tier === "elite" && (
              <div style={{
                position: "absolute", inset: 5,
                border: "1px solid rgba(255,215,0,0.18)",
                borderRadius: 14, pointerEvents: "none", zIndex: 50,
              }} />
            )}

            {/* Shimmer sweep */}
            {shimmer && (
              <div style={{
                position: "absolute", top: 0, left: "-80%",
                width: "55%", height: "100%",
                background:
                  "linear-gradient(90deg,transparent,rgba(255,255,255,0.16),transparent)",
                transform: "skewX(-12deg)",
                animation: "shimmerSweep 0.95s ease-in-out forwards",
                pointerEvents: "none", zIndex: 99,
              }} />
            )}
          </div>
        </div>
      </div>

      {/* ── Action buttons ── */}
      <div className="flex gap-3 flex-wrap justify-center">
        <button
          onClick={downloadCard}
          className="px-6 py-3 rounded-pill border border-white/25 bg-transparent text-white text-sm font-semibold active:scale-[0.97] transition-transform"
        >
          Download
        </button>
        <button
          onClick={shareCard}
          className="px-6 py-3 rounded-pill border border-white/25 bg-transparent text-white text-sm font-semibold active:scale-[0.97] transition-transform"
        >
          Share
        </button>
        <Link
          href="/upload"
          className="px-6 py-3 rounded-pill border border-white/25 bg-transparent text-white text-sm font-semibold active:scale-[0.97] transition-transform inline-block"
        >
          Rescan
        </Link>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-pill bg-accent text-ink text-sm font-semibold z-[1000] whitespace-nowrap shadow-accent">
          {toast}
        </div>
      )}

      <BottomNav />
    </main>
  );
}
