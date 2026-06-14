"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CameraIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { createClient } from "@/lib/supabase/client";
import {
  calculateMetrics,
  averageMetrics,
  type AveragedMetrics,
  type FaceMetrics,
} from "@/lib/face-analysis";
import { averageSkinMetrics, type SkinMetrics } from "@/lib/skin-analysis";
import ReportCard from "./ReportCard";

export type UserProfile = {
  sleep_hours: string | null;
  water_intake: string | null;
  diet_type: string | null;
  stress_level: string | null;
  activity_level: string | null;
  skin_type: string | null;
  budget_tier: string | null;
  grooming_goal: string | null;
  face_wash_frequency: string | null;
};

type Phase =
  | { tag: "loading"; pct: number; msg: string }
  | { tag: "done"; face: AveragedMetrics; skin: SkinMetrics | null }
  | { tag: "error"; msg: string }
  | { tag: "empty" };

const SCAN_MSGS = [
  "Loading AI models…",
  "Initialising face mesh…",
  "Mapping facial landmarks…",
  "Checking skin condition…",
  "Computing your scores…",
  "Saving results…",
];

export default function AnalysisClient({
  userId,
  profile,
}: {
  userId: string;
  profile: UserProfile | null;
}) {
  const [phase, setPhase] = useState<Phase>({ tag: "loading", pct: 0, msg: SCAN_MSGS[0] });
  const supabase = useRef(createClient()).current;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run(); }, []);

  function prog(pct: number, msg: string) {
    setPhase({ tag: "loading", pct, msg });
  }

  async function fetchSkinMetrics(photo: string): Promise<SkinMetrics | null> {
    try {
      const res = await fetch("/api/skin-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: photo }),
      });
      if (!res.ok) return null;
      return await res.json() as SkinMetrics;
    } catch { return null; }
  }

  async function run() {
    const raw = sessionStorage.getItem("sundarification-photos");

    if (!raw) {
      const { data } = await supabase
        .from("face_analyses")
        .select(
          "face_shape,jawline_score,eye_spacing_score,symmetry_score,structure_score," +
          "forehead_size,nose_ratio,lip_ratio,cheekbone_definition," +
          "skin_score,skin_texture,acne_level,dark_circles,skin_oiliness"
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = data as any;
      if (row && !row.error && row.face_shape) {
        setPhase({
          tag: "done",
          face: {
            faceShape:           row.face_shape,
            jawlineScore:        row.jawline_score,
            eyeSpacingScore:     row.eye_spacing_score,
            symmetryScore:       row.symmetry_score,
            structureScore:      row.structure_score,
            foreheadSize:        row.forehead_size        ?? "medium",
            noseRatio:           row.nose_ratio           ?? "balanced",
            lipRatio:            row.lip_ratio            ?? "balanced",
            cheekboneDefinition: row.cheekbone_definition ?? "medium",
          },
          skin: row.skin_score != null ? {
            skinScore:    row.skin_score,
            skinTexture:  row.skin_texture,
            acneLevel:    row.acne_level,
            darkCircles:  row.dark_circles,
            skinOiliness: row.skin_oiliness,
          } : null,
        });
      } else {
        setPhase({ tag: "empty" });
      }
      return;
    }

    let photos: string[];
    try {
      photos = JSON.parse(raw);
    } catch {
      setPhase({ tag: "error", msg: "Could not read stored photos. Please upload again." });
      return;
    }

    if (!photos.length) { setPhase({ tag: "empty" }); return; }

    try {
      prog(5, SCAN_MSGS[0]);
      const [fld] = await Promise.all([
        import("@tensorflow-models/face-landmarks-detection"),
        import("@tensorflow/tfjs-backend-webgl"),
      ]);
      const tf = await import("@tensorflow/tfjs-core");
      try { await tf.setBackend("webgl"); } catch { await tf.setBackend("cpu"); }
      await tf.ready();

      prog(18, SCAN_MSGS[1]);
      const detector = await fld.createDetector(
        fld.SupportedModels.MediaPipeFaceMesh,
        { runtime: "tfjs", refineLandmarks: false }
      );
      prog(22, SCAN_MSGS[2]);

      const faceResults: FaceMetrics[] = [];
      const skinResults: SkinMetrics[] = [];
      const total = photos.length;

      for (let i = 0; i < total; i++) {
        prog(
          22 + Math.round((i / total) * 58),
          i === 0 ? SCAN_MSGS[2] : `Analysing photo ${i + 1} of ${total}…`
        );

        const img = await loadImg(photos[i]);
        const { naturalWidth: w, naturalHeight: h } = img;

        const [faces, skinM] = await Promise.all([
          detector.estimateFaces(img),
          fetchSkinMetrics(photos[i]),
        ]);

        if (faces[0]?.keypoints?.length >= 468) {
          const lm = faces[0].keypoints.slice(0, 468).map(kp => ({
            x: kp.x / w, y: kp.y / h, z: (kp.z ?? 0) / w,
          }));
          const m = calculateMetrics(lm);
          if (m) faceResults.push(m);
        }
        if (skinM) skinResults.push(skinM);
      }

      prog(85, SCAN_MSGS[4]);

      if (!faceResults.length) {
        sessionStorage.removeItem("sundarification-photos");
        setPhase({ tag: "error", msg: "No faces detected. Try well-lit photos facing the camera directly." });
        return;
      }

      const avgFace = averageMetrics(faceResults);
      const avgSkin = skinResults.length ? averageSkinMetrics(skinResults) : null;

      prog(94, SCAN_MSGS[5]);

      await supabase.from("face_analyses").insert({
        user_id:              userId,
        face_shape:           avgFace.faceShape,
        jawline_score:        avgFace.jawlineScore,
        eye_spacing_score:    avgFace.eyeSpacingScore,
        symmetry_score:       avgFace.symmetryScore,
        structure_score:      avgFace.structureScore,
        forehead_size:        avgFace.foreheadSize,
        nose_ratio:           avgFace.noseRatio,
        lip_ratio:            avgFace.lipRatio,
        cheekbone_definition: avgFace.cheekboneDefinition,
        ...(avgSkin ? {
          skin_score:    avgSkin.skinScore,
          skin_texture:  avgSkin.skinTexture,
          acne_level:    avgSkin.acneLevel,
          dark_circles:  avgSkin.darkCircles,
          skin_oiliness: avgSkin.skinOiliness,
        } : {}),
      });

      sessionStorage.removeItem("sundarification-photos");
      setPhase({ tag: "done", face: avgFace, skin: avgSkin });
    } catch (err: unknown) {
      sessionStorage.removeItem("sundarification-photos");
      setPhase({ tag: "error", msg: err instanceof Error ? err.message : String(err) });
    }
  }

  // ── Loading ──────────────────────────────────────────────────────────────

  if (phase.tag === "loading") {
    const isDone = phase.pct >= 100;
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 bg-dark">
        <div className="w-full max-w-xs flex flex-col items-center gap-10">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-card border-2 border-accent/40"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="absolute inset-3 rounded-full border-2 border-white/20"
            />
            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center"
            >
              <CameraIcon className="w-8 h-8 text-accent" />
            </motion.div>
          </div>
          <div className="text-center">
            <p className="text-white font-bold text-2xl">
              {isDone ? "✓ Done" : "Reading your face..."}
            </p>
            <p className="text-light text-sm mt-2">
              {isDone ? "Preparing your report" : "this takes about 15 seconds"}
            </p>
          </div>
          <div className="w-full flex flex-col gap-2">
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-700 ease-out"
                style={{ width: `${phase.pct}%` }}
              />
            </div>
            <p className="text-xs text-light text-center flex items-center justify-center gap-1">
              {phase.msg}
              {!isDone && (
                <span className="inline-flex gap-0.5">
                  <span className="animate-pulse">.</span>
                  <span className="animate-pulse [animation-delay:0.2s]">.</span>
                  <span className="animate-pulse [animation-delay:0.4s]">.</span>
                </span>
              )}
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (phase.tag === "empty") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 bg-cream">
        <div className="flex flex-col items-center gap-5 text-center max-w-xs bg-surface rounded-card shadow-card p-8">
          <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center">
            <CameraIcon className="w-7 h-7 text-accent-dark" />
          </div>
          <p className="heading-s">No photos found</p>
          <p className="text-sm text-muted">Upload at least 4 face photos to run an analysis.</p>
          <Link href="/upload" className="px-6 py-3 rounded-pill bg-accent text-ink font-bold text-sm shadow-accent active:scale-[0.97] transition-transform">
            Go to Upload →
          </Link>
        </div>
      </main>
    );
  }

  if (phase.tag === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 bg-cream">
        <div className="flex flex-col items-center gap-5 text-center max-w-xs bg-surface rounded-card shadow-card p-8">
          <div className="w-14 h-14 rounded-full bg-danger/10 flex items-center justify-center">
            <ExclamationTriangleIcon className="w-7 h-7 text-danger" />
          </div>
          <p className="heading-s">Analysis failed</p>
          <p className="text-sm text-muted leading-relaxed">{phase.msg}</p>
          <Link href="/upload" className="px-6 py-3 rounded-pill bg-surface shadow-card border border-line text-ink text-sm font-semibold active:scale-[0.97] transition-transform">
            Try again
          </Link>
        </div>
      </main>
    );
  }

  return <ReportCard face={phase.face} skin={phase.skin} profile={profile} />;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}
