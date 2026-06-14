// Pure routine-generation logic — no I/O, fully derived from face_analyses + user_profiles rows.

import type { AveragedMetrics, FaceShape, CheekboneDef, ForeheadSize } from "@/lib/face-analysis";
import type { SkinMetrics } from "@/lib/skin-analysis";

export type RoutineProfile = {
  skin_type: string | null;
  sleep_hours: string | null;
  water_intake: string | null;
  diet_type: string | null;
  stress_level: string | null;
  activity_level: string | null;
  grooming_goal: string | null;
  face_wash_frequency: string | null;
  substance_use: string | null;
};

export type Step = {
  icon: string;
  title: string;
  body: string;
};

export type RoutineResult = {
  morning: Step[];
  night: Step[];
  sleepTip: string | null;
  lifestyleTips: string[];
  faceTips: Step[];
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function resolvedSkinType(profile: RoutineProfile | null, skin: SkinMetrics | null): "oily" | "dry" | "normal" | "combination" {
  const p = (profile?.skin_type ?? "").toLowerCase();
  if (p.includes("oily")) return "oily";
  if (p.includes("dry")) return "dry";
  if (p.includes("combination")) return "combination";
  if (p.includes("normal")) return "normal";

  // Fall back to the AI-detected oiliness from the most recent scan
  if (skin?.skinOiliness === "very oily" || skin?.skinOiliness === "oily") return "oily";
  if (skin?.skinOiliness === "dry") return "dry";
  return "normal";
}

function isSleepLow(sleep: string | null): boolean {
  const v = (sleep ?? "").toLowerCase();
  return v.includes("less than 5") || v.includes("5") || v.includes("5–6") || v.includes("5-6");
}

// ── Morning routine ────────────────────────────────────────────────────────────

export function buildMorningRoutine(profile: RoutineProfile | null, skin: SkinMetrics | null): Step[] {
  const steps: Step[] = [];
  const skinType = resolvedSkinType(profile, skin);

  steps.push({
    icon: "🧼",
    title: "Face wash",
    body:
      skinType === "oily"
        ? "Use a foaming/gel face wash to control excess oil and keep pores clear."
        : skinType === "dry"
        ? "Use a cream/milk face wash — it cleanses without stripping moisture."
        : "Use a gentle, pH-balanced face wash suited to your skin.",
  });

  if (skin?.acneLevel === "moderate" || skin?.acneLevel === "severe") {
    steps.push({
      icon: "💧",
      title: "Toner",
      body: "Apply an alcohol-free toner with niacinamide to calm inflammation and balance oil production.",
    });
  }

  steps.push({
    icon: "🧴",
    title: "Moisturiser",
    body:
      skinType === "oily"
        ? "Lightweight, oil-free gel moisturiser — hydrates without adding shine."
        : skinType === "dry"
        ? "Cream-based moisturiser to lock in hydration through the day."
        : "Lightweight, balanced moisturiser to keep skin comfortable all day.",
  });

  steps.push({
    icon: "☀️",
    title: "Sunscreen",
    body: "SPF 50 sunscreen — non-negotiable, even indoors. This is the single biggest anti-ageing habit.",
  });

  if ((profile?.grooming_goal ?? "").toLowerCase().includes("better beard")) {
    steps.push({
      icon: "🧔",
      title: "Beard oil",
      body: "Apply beard oil on a clean, dry beard to soften hair, reduce itchiness, and add a healthy sheen.",
    });
  }

  return steps;
}

// ── Night routine ──────────────────────────────────────────────────────────────

export function buildNightRoutine(profile: RoutineProfile | null, skin: SkinMetrics | null): { steps: Step[]; sleepTip: string | null } {
  const steps: Step[] = [];
  const skinType = resolvedSkinType(profile, skin);

  steps.push({
    icon: "🌊",
    title: "Face wash",
    body: "Cleanse thoroughly to remove the day's sweat, oil, sunscreen, and pollution buildup.",
  });

  let serumBody: string;
  if (skin?.darkCircles === "mild" || skin?.darkCircles === "visible") {
    serumBody = "Vitamin C serum under the eyes to brighten dark circles and boost collagen overnight.";
  } else if (skin?.acneLevel && skin.acneLevel !== "none") {
    serumBody = "Salicylic acid or benzoyl peroxide spot treatment on active breakouts.";
  } else if (skin?.skinTexture === "rough" || skin?.skinTexture === "very rough") {
    serumBody = "Retinol (start 2x per week) to smooth texture and boost cell turnover.";
  } else {
    serumBody = "Hydrating serum (hyaluronic acid) to support overnight skin repair.";
  }
  steps.push({ icon: "✨", title: "Treatment serum", body: serumBody });

  steps.push({
    icon: "🌙",
    title: "Moisturiser",
    body:
      skinType === "dry"
        ? "Rich, heavier night cream — your skin repairs and rehydrates most while you sleep."
        : "A slightly heavier moisturiser than your morning one to support overnight repair.",
  });

  const sleepTip = isSleepLow(profile?.sleep_hours ?? null)
    ? "Your skin repairs itself during sleep. Try to get 7+ hours — it's the most powerful skincare routine you have."
    : null;

  return { steps, sleepTip };
}

// ── Lifestyle tips ────────────────────────────────────────────────────────────

export function buildLifestyleTips(profile: RoutineProfile | null): string[] {
  const tips: string[] = [];

  const water = (profile?.water_intake ?? "").toLowerCase();
  if (water.includes("less than 1")) {
    tips.push("Drink 2+ litres of water daily. It directly reduces dryness and dark circles.");
  }

  const stress = (profile?.stress_level ?? "").toLowerCase();
  if (stress.includes("very stressed")) {
    tips.push("High stress triggers cortisol, which causes acne and hair fall. A 10-minute morning walk can help.");
  }

  const diet = (profile?.diet_type ?? "").toLowerCase();
  if (diet.includes("junk")) {
    tips.push("Oily food increases sebum production. Try replacing one junk meal a day with home food.");
  }

  const sleep = (profile?.sleep_hours ?? "").toLowerCase();
  if (sleep.includes("less than 5")) {
    tips.push("You're sleeping under 5 hours — this is the #1 thing holding your skin back. Prioritise sleep before anything else.");
  }

  const activity = (profile?.activity_level ?? "").toLowerCase();
  if (activity.includes("mostly sitting")) {
    tips.push("A sedentary routine slows circulation. Even a 20-minute daily walk improves skin tone and reduces puffiness.");
  }

  const substance = (profile?.substance_use ?? "").toLowerCase();
  if (substance.includes("smoke")) {
    tips.push("Smoking accelerates collagen breakdown and dulls skin tone — cutting back has visible effects within weeks.");
  }
  if (substance.includes("drink") && !tips.some(t => t.startsWith("Smoking"))) {
    tips.push("Alcohol dehydrates skin overnight. Pair every drink with a glass of water to offset the effect.");
  }

  const wash = (profile?.face_wash_frequency ?? "").toLowerCase();
  if (wash.includes("never") || wash.includes("more than twice")) {
    tips.push(
      wash.includes("never")
        ? "Washing your face twice daily (AM & PM) removes oil and pollutants that build up over the day."
        : "Washing more than twice a day can strip your skin's natural barrier — twice daily is the sweet spot."
    );
  }

  // Generic fallbacks to guarantee 3 tips
  const fallbacks = [
    "Change your pillowcase weekly — it collects oil, dirt, and bacteria that transfer back onto your skin.",
    "Never sleep with sunscreen or makeup on — double cleansing at night prevents clogged pores.",
    "Consistency beats intensity. A simple 4-step routine done daily outperforms an elaborate one done occasionally.",
  ];

  let i = 0;
  while (tips.length < 3 && i < fallbacks.length) tips.push(fallbacks[i++]);

  return tips.slice(0, 3);
}

// ── Face-shape & feature based grooming tips ─────────────────────────────────

function faceShapeTip(shape: FaceShape): Step {
  const map: Record<FaceShape, Step> = {
    oval: {
      icon: "✨",
      title: "Oval face — go versatile",
      body: "Almost any haircut and beard style works for you. Use this to experiment — textured crops, fades, and full beards all suit your proportions.",
    },
    round: {
      icon: "📐",
      title: "Round face — add angles",
      body: "Choose haircuts with height on top (quiff, pompadour) and a tapered beard along the jaw to create definition and elongate the face.",
    },
    square: {
      icon: "🔲",
      title: "Square face — soften the edges",
      body: "Your jawline is already strong. Slightly rounded haircuts and medium-length beards balance the angles without losing the structure.",
    },
    heart: {
      icon: "❤️",
      title: "Heart face — balance the chin",
      body: "A fuller beard around the jaw and chin adds visual weight to balance a wider forehead. Avoid styles that add extra volume on top.",
    },
    oblong: {
      icon: "📏",
      title: "Oblong face — add width",
      body: "Fuller beards and haircuts with width (not height) shorten the visual length of your face. Avoid long, vertical hairstyles.",
    },
    diamond: {
      icon: "💎",
      title: "Diamond face — highlight the cheekbones",
      body: "Your cheekbones are a strong feature. Styles with width at the forehead and chin (fringe + light beard) balance the narrower jaw and forehead.",
    },
  };
  return map[shape];
}

function jawlineTip(score: number): Step | null {
  if (score < 5.5) {
    return {
      icon: "🪒",
      title: "Strengthen your jawline visually",
      body: "A short, well-lined beard adds instant definition. Keep the neckline trimmed cleanly just above the Adam's apple for the sharpest effect.",
    };
  }
  if (score >= 8) {
    return {
      icon: "💪",
      title: "Show off your jawline",
      body: "Your jawline is a standout feature — light stubble or a clean shave keeps it visible and on display.",
    };
  }
  return null;
}

function cheekboneTip(def: CheekboneDef): Step | null {
  if (def === "high") {
    return {
      icon: "🌟",
      title: "High cheekbones — keep skin healthy",
      body: "Prominent cheekbones catch light naturally. Regular exfoliation and SPF keep this feature looking sharp and even-toned.",
    };
  }
  if (def === "low") {
    return {
      icon: "🎨",
      title: "Add subtle definition",
      body: "A well-groomed beard with slightly fuller sides adds structure and visually lifts the cheek area.",
    };
  }
  return null;
}

function foreheadTip(size: ForeheadSize): Step | null {
  if (size === "large") {
    return {
      icon: "💇",
      title: "Frame your forehead",
      body: "A textured fringe or side-swept style reduces forehead visibility and adds balance to your face shape.",
    };
  }
  if (size === "small") {
    return {
      icon: "💇",
      title: "Open up your hairline",
      body: "Swept-back or short-on-top styles add visual height and avoid making the forehead look smaller.",
    };
  }
  return null;
}

export function buildFaceTips(face: AveragedMetrics | null): Step[] {
  if (!face) return [];

  const tips: Step[] = [faceShapeTip(face.faceShape)];

  const jaw = jawlineTip(face.jawlineScore);
  if (jaw) tips.push(jaw);

  const cheek = cheekboneTip(face.cheekboneDefinition);
  if (cheek) tips.push(cheek);

  const forehead = foreheadTip(face.foreheadSize);
  if (forehead) tips.push(forehead);

  return tips.slice(0, 4);
}

// ── Top-level builder ─────────────────────────────────────────────────────────

export function buildRoutine(
  face: AveragedMetrics | null,
  skin: SkinMetrics | null,
  profile: RoutineProfile | null
): RoutineResult {
  const morning = buildMorningRoutine(profile, skin);
  const { steps: night, sleepTip } = buildNightRoutine(profile, skin);
  const lifestyleTips = buildLifestyleTips(profile);
  const faceTips = buildFaceTips(face);

  return { morning, night, sleepTip, lifestyleTips, faceTips };
}
