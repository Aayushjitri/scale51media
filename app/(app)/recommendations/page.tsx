import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  detectProblems,
  rankProducts,
  resolvedSkinType,
  budgetCeilingFromProfile,
  type Product,
} from "@/lib/recommendations";
import RecommendationsClient from "./RecommendationsClient";
import BottomNav from "@/components/BottomNav";

export default async function RecommendationsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: face }, { data: profile }, { data: products }] = await Promise.all([
    supabase
      .from("face_analyses")
      .select("acne_level,dark_circles,skin_oiliness,skin_texture")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from("user_profiles")
      .select("skin_type,grooming_goal,budget_tier")
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("products")
      .select("id,name,brand,price_inr,category,problem_tags,skin_type_tags,budget_tier,buy_link,image_url"),
  ]);

  const problems = detectProblems(face ?? null, profile ?? null);
  const skinType = resolvedSkinType(profile ?? null, face ?? null);
  const ranked = rankProducts((products ?? []) as Product[], problems, skinType);
  const defaultCeiling = budgetCeilingFromProfile(profile?.budget_tier ?? null);

  return (
    <main className="min-h-screen bg-cream pb-28">
      <div className="w-full max-w-md mx-auto px-6 pt-12 flex flex-col gap-6">
        <div className="animate-fade-slide-up">
          <h1 className="heading-l">Recommended For You</h1>
          <p className="body-text text-muted mt-1">
            Personalised picks based on your analysis.
          </p>
        </div>

        <RecommendationsClient products={ranked} defaultCeiling={defaultCeiling} />
      </div>

      <BottomNav />
    </main>
  );
}
