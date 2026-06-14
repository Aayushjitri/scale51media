import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AnalysisClient from "./AnalysisClient";

export default async function AnalysisPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("user_profiles")
    .select(
      "sleep_hours,water_intake,diet_type,stress_level,activity_level," +
      "skin_type,budget_tier,grooming_goal,face_wash_frequency"
    )
    .eq("user_id", user.id)
    .single();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <AnalysisClient userId={user.id} profile={(profile as any) ?? null} />;
}
