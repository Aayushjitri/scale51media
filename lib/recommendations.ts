// Pure recommendation-matching logic — no I/O.

export type Product = {
  id: string;
  name: string;
  brand: string;
  price_inr: number;
  category: string;
  problem_tags: string[];
  skin_type_tags: string[];
  budget_tier: string;
  buy_link: string;
  image_url: string;
};

export type RecommendedProduct = Product & {
  reason: string;
  score: number;
};

export type FaceSignals = {
  acne_level: string | null;
  dark_circles: string | null;
  skin_oiliness: string | null;
  skin_texture: string | null;
};

export type ProfileSignals = {
  skin_type: string | null;
  grooming_goal: string | null;
  budget_tier: string | null;
};

const PROBLEM_LABELS: Record<string, string> = {
  dark_circles:   "Reduces dark circles",
  oily_skin:      "Controls excess oil",
  acne:           "Helps clear acne & breakouts",
  dry_skin:       "Deeply hydrates dry skin",
  rough_texture:  "Smooths rough texture",
  patchy_beard:   "Promotes fuller beard growth",
  frizzy_hair:    "Tames frizz",
  dull_hair:      "Adds shine to dull hair",
};

const SKIN_LABELS: Record<string, string> = {
  oily:        "oily skin",
  dry:         "dry skin",
  combination: "combination skin",
  normal:      "normal skin",
  all:         "all skin types",
};

// Maps a user_profiles.budget_tier answer to a price ceiling in ₹.
export function budgetCeilingFromProfile(budgetTier: string | null): number {
  const v = (budgetTier ?? "").toLowerCase();
  if (v.includes("under") || v.includes("500")) return 500;
  if (v.includes("1500")) return 1500;
  if (v.includes("3000")) return Infinity;
  return 1500; // sensible default
}

export function resolvedSkinType(profile: ProfileSignals | null, face: FaceSignals | null): string {
  const p = (profile?.skin_type ?? "").toLowerCase();
  if (p.includes("oily")) return "oily";
  if (p.includes("dry")) return "dry";
  if (p.includes("combination")) return "combination";
  if (p.includes("normal")) return "normal";

  if (face?.skin_oiliness === "very oily" || face?.skin_oiliness === "oily") return "oily";
  if (face?.skin_oiliness === "dry") return "dry";
  return "normal";
}

// ── Detect skin/grooming problems from the latest scan + onboarding answers ──

export function detectProblems(face: FaceSignals | null, profile: ProfileSignals | null): string[] {
  const problems = new Set<string>();

  if (face?.acne_level && face.acne_level !== "none") problems.add("acne");
  if (face?.dark_circles && face.dark_circles !== "none") problems.add("dark_circles");

  if (face?.skin_oiliness === "oily" || face?.skin_oiliness === "very oily") problems.add("oily_skin");
  if (face?.skin_oiliness === "dry") problems.add("dry_skin");

  if (face?.skin_texture === "rough" || face?.skin_texture === "very rough") problems.add("rough_texture");

  const goal = (profile?.grooming_goal ?? "").toLowerCase();
  if (goal.includes("beard")) problems.add("patchy_beard");
  if (goal.includes("hairstyle") || goal.includes("glow-up")) {
    problems.add("frizzy_hair");
    problems.add("dull_hair");
  }

  return Array.from(problems);
}

// ── Score + explain a single product ──────────────────────────────────────────

export function scoreProduct(product: Product, problems: string[], skinType: string): RecommendedProduct {
  const matchedProblems = product.problem_tags.filter(t => problems.includes(t));
  const skinMatch = product.skin_type_tags.includes("all") || product.skin_type_tags.includes(skinType);

  const score = matchedProblems.length * 2 + (skinMatch ? 1 : 0);

  const reasonParts: string[] = matchedProblems.map(t => PROBLEM_LABELS[t] ?? t);
  if (!reasonParts.length) {
    reasonParts.push(`Great pick for ${product.category}`);
  }

  const skinLabel = SKIN_LABELS[skinType] ?? "your skin";
  const reason = `${reasonParts.join(" · ")} — suits ${skinLabel}`;

  return { ...product, score, reason };
}

export function rankProducts(products: Product[], problems: string[], skinType: string): RecommendedProduct[] {
  return products
    .map(p => scoreProduct(p, problems, skinType))
    .sort((a, b) => b.score - a.score);
}
