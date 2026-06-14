// Pure landmark math — no browser APIs, no MediaPipe imports here.

export type FaceShape        = "oval" | "square" | "round" | "heart" | "oblong" | "diamond";
export type ForeheadSize     = "small" | "medium" | "large";
export type NoseRatio        = "narrow" | "balanced" | "wide";
export type LipRatio         = "thin" | "balanced" | "full";
export type CheekboneDef     = "low" | "medium" | "high";

export type FaceMetrics = {
  faceShape:           FaceShape;
  jawlineScore:        number;   // 1–10
  eyeSpacingScore:     number;   // 1–10
  symmetryScore:       number;   // 1–10
  structureScore:      number;   // 1–10
  foreheadSize:        ForeheadSize;
  noseRatio:           NoseRatio;
  lipRatio:            LipRatio;
  cheekboneDefinition: CheekboneDef;
  confidence:          number;   // 0–1
};

export type AveragedMetrics = Omit<FaceMetrics, "confidence">;

type Lm = { x: number; y: number; z: number };

// ── Helpers ────────────────────────────────────────────────────────────────

function d(a: Lm, b: Lm) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function r1(n: number) {
  return Math.round(n * 10) / 10;
}

function scoreFromDev(deviation: number, sensitivity: number): number {
  return r1(clamp(10 - deviation * sensitivity, 1, 10));
}

// ── Main calculation ────────────────────────────────────────────────────────
//
// Key MediaPipe Face Mesh 468-landmark indices:
//   10  = forehead top-centre         152 = chin
//  234  = left cheekbone contour      454 = right cheekbone contour
//   54  = left brow outer             284 = right brow outer
//  172  = left jaw angle              397 = right jaw angle
//    4  = nose tip (axis reference)
//   33  = left eye outer              133 = left eye inner
//  362  = right eye inner             263 = right eye outer
//   61  = left mouth corner           291 = right mouth corner
//  105  = left brow centre            334 = right brow centre
//  129  = left nose wing              358 = right nose wing
//   13  = upper lip top               14  = lower lip bottom

export function calculateMetrics(lm: Lm[]): FaceMetrics | null {
  if (lm.length < 468) return null;

  const faceLength     = d(lm[10],  lm[152]);
  const cheekboneWidth = d(lm[234], lm[454]);
  const foreheadWidth  = d(lm[54],  lm[284]);
  const jawWidth       = d(lm[172], lm[397]);

  if (cheekboneWidth < 0.05) return null;

  const lenRatio  = faceLength / cheekboneWidth;
  const jawRatio  = jawWidth   / cheekboneWidth;
  const browRatio = foreheadWidth / cheekboneWidth;

  // ── Face shape ─────────────────────────────────────────────────────────
  let faceShape: FaceShape;
  const isTall      = lenRatio  > 1.45;
  const isShort     = lenRatio  < 1.25;
  const isNarrowJaw = jawRatio  < 0.78;
  const isBroadJaw  = jawRatio  > 0.88;
  const isWideBrow  = browRatio > 0.92;
  const cheekDom    = cheekboneWidth > foreheadWidth * 1.08 && cheekboneWidth > jawWidth * 1.08;

  if      (isTall && Math.abs(browRatio - jawRatio) < 0.12) faceShape = "oblong";
  else if (cheekDom && isNarrowJaw && !isWideBrow)          faceShape = "diamond";
  else if (isWideBrow && isNarrowJaw)                       faceShape = "heart";
  else if (isTall)                                          faceShape = "oval";
  else if (isBroadJaw && isShort)                           faceShape = "square";
  else                                                      faceShape = "round";

  // ── Jawline score ───────────────────────────────────────────────────────
  const jawlineScore = scoreFromDev(Math.abs(jawRatio - 0.80), 25);

  // ── Eye spacing score ───────────────────────────────────────────────────
  const lEyeW    = d(lm[33],  lm[133]);
  const rEyeW    = d(lm[362], lm[263]);
  const avgEyeW  = (lEyeW + rEyeW) / 2 || 0.001;
  const interEye = d(lm[133], lm[362]);
  const eyeSpacingScore = scoreFromDev(Math.abs(interEye / avgEyeW - 1.0), 20);

  // ── Symmetry score ──────────────────────────────────────────────────────
  const midX = lm[4].x;
  const symDev = (
    [[234,454],[172,397],[33,263],[133,362],[61,291],[105,334]] as [number,number][]
  ).map(([l, r]) => Math.abs(Math.abs(lm[l].x - midX) - Math.abs(lm[r].x - midX)))
   .reduce((a, b) => a + b, 0) / 6 / cheekboneWidth;
  const symmetryScore = scoreFromDev(symDev, 80);

  // ── Overall structure score ─────────────────────────────────────────────
  const structureScore = r1((jawlineScore + eyeSpacingScore + symmetryScore) / 3);

  // ── Forehead size ───────────────────────────────────────────────────────
  const browMidX   = (lm[105].x + lm[334].x) / 2;
  const browMidY   = (lm[105].y + lm[334].y) / 2;
  const foreheadH  = Math.sqrt((lm[10].x - browMidX) ** 2 + (lm[10].y - browMidY) ** 2);
  const foreheadRatio = foreheadH / faceLength;
  const foreheadSize: ForeheadSize =
    foreheadRatio > 0.31 ? "large" : foreheadRatio > 0.23 ? "medium" : "small";

  // ── Nose width ratio ────────────────────────────────────────────────────
  // lm[129] = left nose wing outer, lm[358] = right nose wing outer
  const noseW      = d(lm[129], lm[358]);
  const noseWidthR = noseW / cheekboneWidth;
  const noseRatio: NoseRatio =
    noseWidthR > 0.27 ? "wide" : noseWidthR > 0.19 ? "balanced" : "narrow";

  // ── Lip ratio (mouth width relative to face) ────────────────────────────
  const lipW      = d(lm[61], lm[291]);
  const lipWidthR = lipW / cheekboneWidth;
  const lipRatio: LipRatio =
    lipWidthR > 0.50 ? "full" : lipWidthR > 0.36 ? "balanced" : "thin";

  // ── Cheekbone definition ────────────────────────────────────────────────
  const avgNonCheek    = (foreheadWidth + jawWidth) / 2;
  const cheekProminence = (cheekboneWidth - avgNonCheek) / cheekboneWidth;
  const cheekboneDefinition: CheekboneDef =
    cheekProminence > 0.10 ? "high" : cheekProminence > 0.03 ? "medium" : "low";

  // ── Confidence ──────────────────────────────────────────────────────────
  const centerness = clamp(1 - Math.abs(lm[4].x - 0.5) * 2, 0, 1);
  const sizeScore  = clamp(cheekboneWidth / 0.25, 0, 1);
  const confidence = clamp(centerness * 0.6 + sizeScore * 0.4, 0.05, 1);

  return {
    faceShape, jawlineScore, eyeSpacingScore, symmetryScore, structureScore,
    foreheadSize, noseRatio, lipRatio, cheekboneDefinition, confidence,
  };
}

// ── Weighted average across multiple photos ─────────────────────────────────

export function averageMetrics(all: FaceMetrics[]): AveragedMetrics {
  const totalW = all.reduce((s, m) => s + m.confidence, 0) || 1;

  function wavg(key: "jawlineScore" | "eyeSpacingScore" | "symmetryScore" | "structureScore") {
    return r1(all.reduce((s, m) => s + m[key] * m.confidence, 0) / totalW);
  }

  function wPlurality<T extends string>(
    key: "faceShape" | "foreheadSize" | "noseRatio" | "lipRatio" | "cheekboneDefinition"
  ): T {
    const tally: Record<string, number> = {};
    all.forEach(m => { const v = m[key]; tally[v] = (tally[v] ?? 0) + m.confidence; });
    return Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0] as T;
  }

  return {
    faceShape:           wPlurality<FaceShape>("faceShape"),
    jawlineScore:        wavg("jawlineScore"),
    eyeSpacingScore:     wavg("eyeSpacingScore"),
    symmetryScore:       wavg("symmetryScore"),
    structureScore:      wavg("structureScore"),
    foreheadSize:        wPlurality<ForeheadSize>("foreheadSize"),
    noseRatio:           wPlurality<NoseRatio>("noseRatio"),
    lipRatio:            wPlurality<LipRatio>("lipRatio"),
    cheekboneDefinition: wPlurality<CheekboneDef>("cheekboneDefinition"),
  };
}
