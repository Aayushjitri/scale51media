// Pure skin-analysis helpers. All Vision API I/O lives in app/api/skin-analysis.

export type AcneLevel   = "none" | "mild" | "moderate" | "severe";
export type DarkCircles = "none" | "mild" | "visible";
export type SkinTexture = "smooth" | "rough" | "very rough";
export type SkinOiliness = "dry" | "normal" | "oily" | "very oily";

export type SkinMetrics = {
  skinScore:    number;       // 1–10
  skinTexture:  SkinTexture;
  acneLevel:    AcneLevel;
  darkCircles:  DarkCircles;
  skinOiliness: SkinOiliness;
};

// ── Scoring formula (as requested) ─────────────────────────────────────────

export function calculateSkinScore(
  m: Omit<SkinMetrics, "skinScore">
): number {
  let score = 10;

  if (m.acneLevel === "mild")     score -= 1.5;
  if (m.acneLevel === "moderate") score -= 3;
  if (m.acneLevel === "severe")   score -= 5;

  if (m.darkCircles === "mild")    score -= 1;
  if (m.darkCircles === "visible") score -= 2;

  if (m.skinOiliness === "very oily" || m.skinOiliness === "dry") score -= 1;

  return Math.max(1, Math.round(score * 10) / 10);
}

// ── Interpret Google Cloud Vision API response ──────────────────────────────

type VisionLabel = { description: string; score: number; topicality?: number };
type VisionColor = {
  color: { red?: number; green?: number; blue?: number };
  pixelFraction: number;
  score: number;
};

export function interpretVisionResponse(
  labels: VisionLabel[],
  colors: VisionColor[]
): Omit<SkinMetrics, "skinScore"> {
  const lm = new Map<string, number>();
  for (const l of labels) lm.set(l.description.toLowerCase(), l.score);

  // ── Acne ──────────────────────────────────────────────────────────────
  const acneTerms = [
    "acne", "pimple", "blemish", "blackhead", "whitehead",
    "comedone", "milia", "rosacea", "skin condition",
  ];
  const acnePeak = Math.max(...acneTerms.map(t => lm.get(t) ?? 0));

  let acneLevel: AcneLevel;
  if      (acnePeak >= 0.75) acneLevel = "severe";
  else if (acnePeak >= 0.50) acneLevel = "moderate";
  else if (acnePeak >= 0.22) acneLevel = "mild";
  else                        acneLevel = "none";

  // ── Skin texture ──────────────────────────────────────────────────────
  const roughTerms  = ["pore", "rough skin", "skin texture", "enlarged pore", "uneven skin", "textured"];
  const smoothTerms = ["smooth skin", "radiant skin", "glowing skin", "flawless", "clear skin", "porcelain"];

  const roughPeak  = Math.max(...roughTerms.map(t => lm.get(t) ?? 0));
  const smoothPeak = Math.max(...smoothTerms.map(t => lm.get(t) ?? 0));

  let skinTexture: SkinTexture;
  if      (roughPeak > 0.60)                        skinTexture = "very rough";
  else if (roughPeak > 0.30 && roughPeak > smoothPeak) skinTexture = "rough";
  else                                               skinTexture = "smooth";

  // ── Dark circles ──────────────────────────────────────────────────────
  const darkTerms = ["dark circles", "periorbital dark circles", "under-eye", "dark under eye"];
  const darkPeak  = Math.max(...darkTerms.map(t => lm.get(t) ?? 0));

  // Weighted brightness of dominant colors as a secondary signal.
  // In a well-lit face portrait a low overall brightness suggests
  // dark-toned areas (under-eye shadows included).
  const totalFrac = colors.reduce((s, c) => s + c.pixelFraction, 0) || 1;
  const wBright = colors.reduce((s, c) => {
    const r = (c.color.red   ?? 0) / 255;
    const g = (c.color.green ?? 0) / 255;
    const b = (c.color.blue  ?? 0) / 255;
    return s + (0.299 * r + 0.587 * g + 0.114 * b) * c.pixelFraction;
  }, 0) / totalFrac;

  let darkCircles: DarkCircles;
  if      (darkPeak > 0.55 || wBright < 0.22) darkCircles = "visible";
  else if (darkPeak > 0.25 || wBright < 0.36) darkCircles = "mild";
  else                                          darkCircles = "none";

  // ── Oiliness ──────────────────────────────────────────────────────────
  // Oily skin → bright specular highlights (high-score near-white colors)
  // Dry skin  → flat, low-saturation palette

  const wSat = colors.reduce((s, c) => {
    const r = (c.color.red   ?? 0) / 255;
    const g = (c.color.green ?? 0) / 255;
    const b = (c.color.blue  ?? 0) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    return s + sat * c.pixelFraction;
  }, 0) / totalFrac;

  // Top-1 brightest colour (specular highlight indicator)
  const topBright = colors.reduce((max, c) => {
    const r = (c.color.red   ?? 0) / 255;
    const g = (c.color.green ?? 0) / 255;
    const b = (c.color.blue  ?? 0) / 255;
    const br = 0.299 * r + 0.587 * g + 0.114 * b;
    return br * c.score > max ? br * c.score : max;
  }, 0);

  let skinOiliness: SkinOiliness;
  if      (topBright > 0.72 && wBright > 0.62) skinOiliness = "very oily";
  else if (topBright > 0.55 || wBright > 0.52) skinOiliness = "oily";
  else if (wBright   < 0.28 || wSat    < 0.06) skinOiliness = "dry";
  else                                           skinOiliness = "normal";

  return { skinTexture, acneLevel, darkCircles, skinOiliness };
}

// ── Average across multiple photos ─────────────────────────────────────────

export function averageSkinMetrics(all: SkinMetrics[]): SkinMetrics {
  if (!all.length) {
    return { skinScore: 8, skinTexture: "smooth", acneLevel: "none", darkCircles: "none", skinOiliness: "normal" };
  }

  const avgScore = Math.round(
    all.reduce((s, m) => s + m.skinScore, 0) / all.length * 10
  ) / 10;

  function plurality<T extends string>(key: keyof SkinMetrics): T {
    const counts: Record<string, number> = {};
    all.forEach(m => { const v = m[key] as string; counts[v] = (counts[v] ?? 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] as T;
  }

  return {
    skinScore:    avgScore,
    skinTexture:  plurality<SkinTexture>("skinTexture"),
    acneLevel:    plurality<AcneLevel>("acneLevel"),
    darkCircles:  plurality<DarkCircles>("darkCircles"),
    skinOiliness: plurality<SkinOiliness>("skinOiliness"),
  };
}
