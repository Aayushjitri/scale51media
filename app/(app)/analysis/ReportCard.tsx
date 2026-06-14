"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircleIcon,
  ArrowTrendingUpIcon,
  UserCircleIcon,
} from "@heroicons/react/24/solid";
import ScoreCircle from "@/components/ScoreCircle";
import BottomNav from "@/components/BottomNav";
import type { AveragedMetrics } from "@/lib/face-analysis";
import type { SkinMetrics } from "@/lib/skin-analysis";
import type { UserProfile } from "./AnalysisClient";

// ── Types ────────────────────────────────────────────────────────────────────

type Props = {
  face: AveragedMetrics;
  skin: SkinMetrics | null;
  profile: UserProfile | null;
};

type Insight = { icon: string; title: string; body: string };

type Metric = { key: string; label: string; score: number; feedback: string };

// ── Component ────────────────────────────────────────────────────────────────

export default function ReportCard({ face, skin, profile }: Props) {
  const [visible, setVisible] = useState(0);
  const [activeMetric, setActiveMetric] = useState(0);

  useEffect(() => {
    [150, 420, 700, 980, 1260].forEach((ms, i) =>
      setTimeout(() => setVisible(v => Math.max(v, i + 1)), ms)
    );
  }, []);

  const positives = buildPositives(face, skin, profile);
  const improvements = buildImprovements(face, skin, profile);

  const overall = Math.round(
    Math.max(50, Math.min(99, (face.structureScore * 0.6 + (skin?.skinScore ?? face.structureScore) * 0.4) * 9.9))
  );
  const tier = overall >= 85 ? "ELITE" : overall >= 75 ? "GOLD" : overall >= 65 ? "SILVER" : "BRONZE";

  const metrics: Metric[] = [
    { key: "jawline", label: "Jawline", score: face.jawlineScore, feedback: jawFeedback(face.jawlineScore) },
    ...(skin ? [{ key: "skin", label: "Skin", score: skin.skinScore, feedback: skinFeedback(skin) }] : []),
    { key: "symmetry", label: "Symmetry", score: face.symmetryScore, feedback: symmetryFeedback(face.symmetryScore) },
    { key: "eyes", label: "Eyes", score: face.eyeSpacingScore, feedback: eyeFeedback(face.eyeSpacingScore) },
    { key: "forehead", label: "Forehead", score: foreheadScore(face.foreheadSize), feedback: foreheadTip(face.foreheadSize) },
    { key: "nose", label: "Nose", score: noseScore(face.noseRatio), feedback: noseTip(face.noseRatio) },
  ];
  const m = metrics[activeMetric] ?? metrics[0];
  const mLabel = scoreLabel(m.score);

  return (
    <main className="flex flex-col px-6 pt-10 pb-28 bg-cream min-h-screen">
      <div className="w-full max-w-lg mx-auto flex flex-col gap-5">

        {/* ── Hero ── */}
        <Fade show={visible >= 1}>
          <div className="bg-surface rounded-card shadow-card pt-10 pb-6 px-6 flex flex-col items-center text-center relative">
            <div className="relative">
              <div className="w-28 h-28 rounded-full bg-accent/15 flex items-center justify-center overflow-hidden">
                <UserCircleIcon className="w-24 h-24 text-ink/15" />
              </div>
              <div className="absolute -bottom-3 -right-3 w-[64px] h-[64px] rounded-full bg-accent shadow-accent flex items-center justify-center border-4 border-surface">
                <span className="font-extrabold text-ink text-xl">{overall}</span>
              </div>
            </div>
            <p className="caption mt-5">Face Health Score</p>
            <h1 className="heading-l mt-1 capitalize">{face.faceShape} Face</h1>
            <span className="mt-3 px-4 py-1.5 rounded-pill bg-accent/20 text-accent-dark text-xs font-bold uppercase tracking-wider">
              {tier} TIER
            </span>
            <p className="text-sm text-muted mt-3 leading-relaxed">{shapeDesc(face.faceShape)}</p>
          </div>
        </Fade>

        {/* ── Card 1: Face Structure ── */}
        <Fade show={visible >= 1}>
          <SectionCard title="Face Structure">
            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
              {metrics.map((met, i) => (
                <button
                  key={met.key}
                  onClick={() => setActiveMetric(i)}
                  className={`flex-shrink-0 px-4 py-2 rounded-pill text-xs font-semibold transition-colors ${
                    i === activeMetric ? "bg-accent text-ink" : "bg-[#F5F5F5] text-muted"
                  }`}
                >
                  {met.label}
                </button>
              ))}
            </div>

            {/* Active metric detail */}
            <div className="flex items-center gap-4 mt-2">
              <ScoreCircle value={m.score} max={10} size={80} strokeWidth={8} />
              <div className="flex-1">
                <span
                  className={`inline-block px-3 py-1 rounded-pill text-xs font-bold ${
                    mLabel.level === "good"
                      ? "bg-success/15 text-success"
                      : mLabel.level === "mid"
                      ? "bg-warning/15 text-warning"
                      : "bg-danger/15 text-danger"
                  }`}
                >
                  {mLabel.text}
                </span>
                <p className="text-sm text-muted mt-2 leading-relaxed">{m.feedback}</p>
              </div>
            </div>
          </SectionCard>
        </Fade>

        {/* ── Card 2: Lifestyle Insights ── */}
        {profile && (
          <Fade show={visible >= 2}>
            <SectionCard title="Lifestyle Insights">
              <div className="flex flex-col gap-2">
                <LifestyleRow icon="🌙" label="Sleep" body={sleepInsight(profile.sleep_hours)} />
                <LifestyleRow icon="💧" label="Hydration" body={waterInsight(profile.water_intake)} />
                <LifestyleRow icon="🥗" label="Diet" body={dietInsight(profile.diet_type)} />
                <LifestyleRow icon="😤" label="Stress" body={stressInsight(profile.stress_level)} />
                <LifestyleRow icon="🏃" label="Activity" body={activityInsight(profile.activity_level)} />
              </div>
            </SectionCard>
          </Fade>
        )}

        {/* ── Card 3: What's Working ── */}
        <Fade show={visible >= 3}>
          <SectionCard title="What's Working" accent="success">
            <div className="flex flex-col gap-2">
              {positives.map((p, i) => (
                <div key={i} className="flex gap-3 items-start p-3 rounded-input bg-success/5">
                  <CheckCircleIcon className="w-5 h-5 text-success shrink-0 mt-0.5" />
                  <div>
                    <p className="text-ink font-semibold text-sm">{p.title}</p>
                    <p className="text-muted text-xs mt-0.5 leading-relaxed">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </Fade>

        {/* ── Card 4: Areas to Improve ── */}
        <Fade show={visible >= 4}>
          <SectionCard title="Areas to Improve" accent="warning">
            <div className="flex flex-col gap-2">
              {improvements.map((item, i) => (
                <div key={i} className="flex gap-3 items-start p-3 rounded-input bg-warning/5">
                  <ArrowTrendingUpIcon className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                  <div>
                    <p className="text-ink font-semibold text-sm">{item.title}</p>
                    <p className="text-muted text-xs mt-0.5 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </Fade>

        {/* ── Bottom CTAs ── */}
        <Fade show={visible >= 5}>
          <div className="grid grid-cols-3 gap-3 mt-1">
            <Link
              href="/card"
              className="py-3.5 rounded-pill bg-accent text-ink font-bold text-xs text-center shadow-accent active:scale-[0.97] transition-transform flex items-center justify-center"
            >
              My FaceCard
            </Link>
            <Link
              href="/routine"
              className="py-3.5 rounded-pill bg-surface border border-line text-ink font-semibold text-xs text-center active:scale-[0.97] transition-transform flex items-center justify-center"
            >
              Routine
            </Link>
            <Link
              href="/recommendations"
              className="py-3.5 rounded-pill bg-surface border border-line text-ink font-semibold text-xs text-center active:scale-[0.97] transition-transform flex items-center justify-center"
            >
              Products
            </Link>
          </div>
        </Fade>

      </div>

      <BottomNav />
    </main>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Fade({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <div className={`transition-all duration-500 ease-out ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5 pointer-events-none"}`}>
      {children}
    </div>
  );
}

function SectionCard({
  title, accent = "ink", children,
}: {
  title: string; accent?: "ink" | "success" | "warning"; children: React.ReactNode;
}) {
  const text = { ink: "text-ink", success: "text-success", warning: "text-warning" }[accent];
  return (
    <div className="rounded-card bg-surface shadow-card p-5 flex flex-col gap-3">
      <h2 className={`heading-s ${text}`}>{title}</h2>
      {children}
    </div>
  );
}

function LifestyleRow({ icon, label, body }: { icon: string; label: string; body: string }) {
  const level = lifestyleLevel(body);
  return (
    <div className="flex gap-3 items-start p-3 rounded-input bg-[#F5F5F5]">
      <span className="text-base mt-0.5">{icon}</span>
      <div className="flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-ink font-semibold text-sm">{label}</p>
          <span
            className={`px-2.5 py-0.5 rounded-pill text-[10px] font-bold uppercase tracking-wide shrink-0 ${
              level === "good"
                ? "bg-success/15 text-success"
                : level === "watch"
                ? "bg-warning/15 text-warning"
                : "bg-line text-muted"
            }`}
          >
            {level === "good" ? "Great" : level === "watch" ? "Improve" : "OK"}
          </span>
        </div>
        <p className="text-muted text-xs mt-0.5 leading-relaxed">{body}</p>
      </div>
    </div>
  );
}

function lifestyleLevel(body: string): "good" | "watch" | "neutral" {
  const b = body.toLowerCase();
  if (b.includes("ideal") || b.includes("excellent") || b.includes("great")) return "good";
  if (b.includes("below") || b.includes("limiting") || b.includes("#1") || b.includes("significantly below") || b.includes("sedentary") || b.includes("chronic")) return "watch";
  return "neutral";
}

function scoreLabel(score: number): { text: string; level: "good" | "mid" | "low" } {
  if (score >= 7.5) return { text: "Strong", level: "good" };
  if (score >= 5.5) return { text: "Scope to Improve", level: "mid" };
  return { text: "Needs Attention", level: "low" };
}

function foreheadScore(size: string) {
  return ({ small: 6, medium: 8.5, large: 6 } as Record<string, number>)[size] ?? 7;
}

function noseScore(ratio: string) {
  return ({ narrow: 7, balanced: 8.5, wide: 6.5 } as Record<string, number>)[ratio] ?? 7;
}

// ── Dynamic text generators ───────────────────────────────────────────────────

function shapeDesc(s: string) {
  return ({
    oval:    "The most versatile face shape. Almost every hairstyle and grooming style suits you naturally.",
    round:   "Soft curves with balanced features. Angular cuts and structured styles add great definition.",
    square:  "Strong angular jawline — a powerful, masculine feature. Softer styling balances the angles beautifully.",
    heart:   "Wider forehead tapering to a defined chin. Classic and expressive proportions.",
    oblong:  "Long and distinguished with consistent width. Width-adding styles and fuller beards complement you well.",
    diamond: "Striking cheekbone structure — a model-like advantage. Fuller styles at the forehead and jaw balance the face.",
  })[s] ?? "Unique face structure with its own set of advantages.";
}

function jawFeedback(score: number) {
  if (score >= 8.5) return "Excellent jaw definition — a naturally strong feature. Stubble or a beard enhances it even further.";
  if (score >= 7)   return "Well-defined jawline. Light stubble or a short beard defines it even more.";
  if (score >= 5.5) return "Good jaw structure. A short beard creates a noticeably stronger silhouette.";
  if (score >= 4)   return "Average jaw width. A beard or defined moustache adds excellent structure.";
  return "Soft jawline. A full short beard can transform the profile significantly.";
}

function symmetryFeedback(score: number) {
  if (score >= 9)   return "Near-perfect facial symmetry — a rare and striking natural advantage.";
  if (score >= 7.5) return "Good symmetry. Minor natural variation is completely normal and unnoticeable.";
  if (score >= 6)   return "Slightly asymmetric — over 90% of people have this. It is very normal.";
  if (score >= 4)   return "Noticeable asymmetry on one side. Common and does not affect attractiveness.";
  return "Strong asymmetry detected. Facial exercises and grooming can help balance the appearance.";
}

function eyeFeedback(score: number) {
  if (score >= 8.5) return "Ideal eye spacing by the golden ratio — a very balanced and attractive feature.";
  if (score >= 7)   return "Eyes are well-spaced. Works great with thicker, well-defined brows.";
  if (score >= 5)   return "Slightly close-set. Lighter inner-corner makeup opens them up visually.";
  return "Wide-set eyes. A strong brow draws focus inward and centres the features.";
}

function foreheadTip(size: string) {
  return ({
    small:  "Swept-back or textured styles add height. Avoid heavy fringes.",
    medium: "Balanced proportions. Most hairstyle options work well for you.",
    large:  "A fringe or textured front framing reduces the forehead visually.",
  })[size] ?? "";
}

function noseTip(ratio: string) {
  return ({
    narrow:   "A narrow bridge — often a refined feature. Strong brows complement it.",
    balanced: "Proportionate nose width relative to your face. Very versatile.",
    wide:     "Wider nose adds character. Contouring and upward-drawing styles work well.",
  })[ratio] ?? "";
}

function skinFeedback(skin: SkinMetrics) {
  const issues: string[] = [];
  if (skin.acneLevel !== "none")  issues.push(`${skin.acneLevel} acne`);
  if (skin.darkCircles !== "none") issues.push(`${skin.darkCircles} dark circles`);
  if (skin.skinOiliness === "very oily") issues.push("very oily");
  if (skin.skinOiliness === "dry")       issues.push("dry skin");
  if (!issues.length) return `${skin.skinTexture} skin texture — no significant concerns detected.`;
  return `Detected: ${issues.join(", ")}. Texture: ${skin.skinTexture}. Targeted routine recommended.`;
}

// ── Lifestyle insight text ────────────────────────────────────────────────────

function sleepInsight(val: string | null) {
  const v = (val ?? "").toLowerCase();
  if (v.includes("less") || v.includes("4") || v.includes("5"))
    return `You sleep ${val ?? "under 6"} hrs — well below the 7–8 hr ideal. Cortisol spikes during sleep deprivation reduce collagen and worsen dark circles and dullness.`;
  if (v.includes("6"))
    return `You sleep ${val} hrs — slightly below optimal. Even one extra hour noticeably improves skin recovery and eye appearance.`;
  if (v.includes("7") || v.includes("8"))
    return `You sleep ${val} hrs — the ideal window. Skin cell regeneration, collagen synthesis, and growth hormone all peak here. Keep it consistent.`;
  return `You sleep ${val ?? "9+"} hrs — a little above average. Quality matters more than quantity. Make sure you wake feeling refreshed.`;
}

function waterInsight(val: string | null) {
  const v = (val ?? "").toLowerCase();
  if (v.includes("less") || v.includes("1l") || v.includes("0"))
    return `Drinking ${val ?? "under 1L"} daily — significantly below the 2–3L ideal. Dehydration directly dulls skin, emphasises fine lines, and slows toxin flushing.`;
  if (v.includes("1") && v.includes("2"))
    return `Drinking ${val} daily — below optimal. An extra 500ml per day visibly improves skin texture and elasticity within 2–3 weeks.`;
  if (v.includes("2") || v.includes("3"))
    return `Drinking ${val} daily — great hydration. Skin plumpness, glow, and barrier function directly benefit from this level of intake.`;
  return `Drinking ${val ?? "3L+"} daily — excellent. Your skin's natural moisture levels are well supported. Watch electrolyte balance.`;
}

function dietInsight(val: string | null) {
  const v = (val ?? "").toLowerCase();
  if (v.includes("vegan"))
    return "Plant-based diet detected. High in antioxidants which fight skin inflammation. Ensure adequate B12, zinc, and omega-3 — common gaps that affect hair strength and skin clarity.";
  if (v.includes("vegetarian"))
    return "Vegetarian diet. Good fibre intake supports the gut–skin connection. Monitor iron and zinc levels which directly affect hair density and wound healing.";
  if (v.includes("keto") || v.includes("low-carb") || v.includes("low carb"))
    return "Low-carb/keto diet. Reduces blood sugar spikes that trigger acne. An initial skin purging phase is normal — it settles within 4–6 weeks.";
  if (v.includes("omni") || v.includes("balanced"))
    return "Balanced omnivore diet. Good nutrient range overall. Watch processed sugar and dairy — both are common acne triggers for many people.";
  return `${val ?? "Current"} diet. Focus on antioxidant-rich foods (berries, leafy greens) and reduce processed sugar for the clearest impact on skin.`;
}

function stressInsight(val: string | null) {
  const v = (val ?? "").toLowerCase();
  if (v.includes("very") || v.includes("high"))
    return `${val ?? "High"} stress. Chronic cortisol elevation directly increases sebum production (leading to acne), accelerates hair loss, and degrades collagen. This is the #1 lifestyle factor to address.`;
  if (v.includes("moderate") || v.includes("med"))
    return "Moderate stress. Occasional cortisol spikes can trigger breakouts and disrupt sleep quality. Consistent stress management has a measurable impact on skin.";
  return "Low stress — excellent. Cortisol stays low, which keeps sebum controlled, sleep quality high, and inflammation minimal. This is a real skin advantage.";
}

function activityInsight(val: string | null) {
  const v = (val ?? "").toLowerCase();
  if (v.includes("sedentary") || v.includes("low"))
    return "Sedentary lifestyle. Even 20-minute daily walks dramatically improve skin blood flow, oxygenation, and natural detox. Exercise is one of the most effective free skincare tools.";
  if (v.includes("light") || v.includes("lightly"))
    return "Light activity level. A solid foundation. Adding 3x cardio sessions per week noticeably improves complexion and skin glow within 4–6 weeks.";
  if (v.includes("moderate") || v.includes("moderately"))
    return "Moderate activity — good. Regular circulation benefits skin tone, reduces puffiness, and supports natural detox. Keep it consistent.";
  return `${val ?? "Active"} lifestyle — excellent. Endorphins, circulation, and sweat-based detox all contribute to a natural, healthy glow. Ensure post-workout cleansing.`;
}

// ── Positives builder ─────────────────────────────────────────────────────────

function buildPositives(face: AveragedMetrics, skin: SkinMetrics | null, profile: UserProfile | null): Insight[] {
  const out: Insight[] = [];

  if (face.symmetryScore >= 7.5)
    out.push({ icon: "⚖️", title: "Above-average facial symmetry", body: "This is a genuinely rare structural advantage. Symmetry is strongly linked to perceived attractiveness across cultures." });

  if (face.jawlineScore >= 7)
    out.push({ icon: "💪", title: "Well-defined jawline", body: "Strong jaw structure is one of the most valued masculine features. It projects confidence and definition naturally." });

  if (face.faceShape === "oval" || face.faceShape === "heart")
    out.push({ icon: "✨", title: `${face.faceShape.charAt(0).toUpperCase() + face.faceShape.slice(1)} face — highly versatile`, body: "This shape works with virtually every hairstyle, beard style, and grooming approach. You have a lot of flexibility." });

  if (face.cheekboneDefinition === "high")
    out.push({ icon: "💎", title: "High cheekbone definition", body: "Prominent cheekbones are a model-standard structural feature. They catch light beautifully and age very well." });

  if (skin?.acneLevel === "none")
    out.push({ icon: "🧴", title: "Clear skin — no breakouts detected", body: "No active acne or blemishes were found. Your current routine (or genetics) is working well. Maintain it." });

  if (skin?.darkCircles === "none")
    out.push({ icon: "👁️", title: "Healthy under-eye area", body: "No significant dark circles detected. Good sleep, hydration, or genetics are likely the contributors." });

  if (skin?.skinOiliness === "normal")
    out.push({ icon: "🌿", title: "Well-balanced skin moisture", body: "Normal oiliness is the ideal. Your skin barrier is functioning well and maintaining a natural moisture balance." });

  const sleep = (profile?.sleep_hours ?? "").toLowerCase();
  if (sleep.includes("7") || sleep.includes("8"))
    out.push({ icon: "🌙", title: "Ideal sleep pattern", body: "Sleeping 7–8 hrs is the single most impactful habit for skin repair. Your skin is getting peak recovery time every night." });

  const water = (profile?.water_intake ?? "").toLowerCase();
  if (water.includes("2") || water.includes("3") || water.includes("3l"))
    out.push({ icon: "💧", title: "Great hydration habits", body: "2–3L+ of daily water intake keeps skin visibly plumper, clearer, and more elastic. This is a real advantage." });

  const activity = (profile?.activity_level ?? "").toLowerCase();
  if (activity.includes("active") || activity.includes("very"))
    out.push({ icon: "🏃", title: "Active lifestyle — skin benefits daily", body: "Regular exercise increases blood flow, oxygenates skin cells, and triggers natural detox. Your glow has a real biological basis." });

  // Always guarantee at least 3
  const fallbacks: Insight[] = [
    { icon: "🧬", title: "Unique facial structure", body: "Every face has distinct features that work in its favour. Your analysis shows a combination of features that are genuinely yours to work with." },
    { icon: "📈", title: "Taking action is the advantage", body: "Simply running this analysis puts you ahead. Awareness of your skin type and facial structure is the first step to meaningful improvement." },
    { icon: "🎯", title: "Targeted improvement is possible", body: "With your specific scores and profile, a personalised routine can make visible improvements within 6–8 weeks." },
  ];

  let i = 0;
  while (out.length < 3 && i < fallbacks.length) { out.push(fallbacks[i++]); }

  return out.slice(0, 3);
}

// ── Improvements builder ──────────────────────────────────────────────────────

function buildImprovements(face: AveragedMetrics, skin: SkinMetrics | null, profile: UserProfile | null): Insight[] {
  const out: Insight[] = [];

  if (skin?.acneLevel === "moderate" || skin?.acneLevel === "severe")
    out.push({ icon: "🧴", title: "Active acne needs attention", body: `${skin.acneLevel === "severe" ? "Moderate-severe" : "Moderate"} acne detected. A 2-step routine (gentle cleanser + salicylic acid or benzoyl peroxide) can clear this in 6–8 weeks. Consider a dermatologist if persistent.` });
  else if (skin?.acneLevel === "mild")
    out.push({ icon: "🫧", title: "Mild blemishes — easy to address", body: "Mild acne detected. A consistent morning cleanse and a non-comedogenic moisturiser is often enough. Avoid touching your face." });

  if (skin?.darkCircles === "visible")
    out.push({ icon: "😴", title: "Under-eye circles need treatment", body: "Visible dark circles detected. Improve sleep consistency, add an eye cream with caffeine or retinol, and stay well-hydrated. Results appear in 3–4 weeks." });

  if (skin?.skinOiliness === "very oily")
    out.push({ icon: "🧼", title: "Oily skin — use a mattifying routine", body: "Very oily skin detected. A gentle foam cleanser + niacinamide serum + oil-free moisturiser reduces shine significantly within 2–3 weeks." });

  if (skin?.skinOiliness === "dry")
    out.push({ icon: "🌊", title: "Dry skin — prioritise hydration", body: "Dry skin detected. Add a hyaluronic acid serum before moisturiser and consider a barrier-repair cream. Avoid long hot showers which strip natural oils." });

  const sleep = (profile?.sleep_hours ?? "").toLowerCase();
  if (sleep.includes("less") || sleep.includes("5") || sleep.includes("6"))
    out.push({ icon: "🌙", title: "Improve sleep for faster skin results", body: "Getting under 7 hrs is limiting your skin's nightly repair window. Even shifting bedtime 30 minutes earlier creates measurable improvement within 2 weeks." });

  const stress = (profile?.stress_level ?? "").toLowerCase();
  if (stress.includes("high") || stress.includes("very"))
    out.push({ icon: "🧘", title: "Stress management is skincare", body: "High stress is directly causing hormonal acne and potentially accelerating hair thinning. Even 10 minutes of daily breathing exercises measurably reduces cortisol." });

  if (face.jawlineScore < 5)
    out.push({ icon: "💪", title: "Strengthen jaw definition", body: "Low jawline score. A structured beard, jaw exercises (mewing, chewing resistance gum), and reducing body fat percentage all visibly improve jaw definition." });

  const water = (profile?.water_intake ?? "").toLowerCase();
  if (water.includes("less") || (water.includes("1") && !water.includes("2")))
    out.push({ icon: "💧", title: "Increase daily water intake", body: "Drinking under 2L is limiting your skin's hydration and clarity. Start with 500ml extra per day and work up — the skin difference is visible in 10–14 days." });

  // Fallback improvements
  const fallbacks: Insight[] = [
    { icon: "🌞", title: "Add SPF to your daily routine", body: "Daily SPF 30+ prevents the single biggest cause of premature ageing. Takes 30 seconds and makes a compounding difference over months." },
    { icon: "🍭", title: "Reduce processed sugar intake", body: "High sugar causes glycation — a process that stiffens collagen and dulls skin tone. Cutting added sugar is one of the fastest dietary wins for skin." },
    { icon: "🧖", title: "Weekly exfoliation improves texture", body: "A gentle chemical exfoliant (AHA/BHA) once or twice per week removes dead skin cells, unclogs pores, and noticeably brightens skin within 2–3 weeks." },
  ];

  let i = 0;
  while (out.length < 3 && i < fallbacks.length) { out.push(fallbacks[i++]); }

  return out.slice(0, 4);
}
