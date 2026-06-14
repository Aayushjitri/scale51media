"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type OnboardingAnswers = {
  skin_type: string;
  sleep_hours: string;
  water_intake: string;
  face_wash_frequency: string;
  grooming_goal: string;
  activity_level: string;
  diet_type: string;
  substance_use: string;
  stress_level: string;
  budget_tier: string;
};

export async function saveOnboarding(data: OnboardingAnswers) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  await supabase.from("user_profiles").upsert({
    user_id: user.id,
    ...data,
    completed_at: new Date().toISOString(),
  });

  // Store completion flag in user metadata — middleware reads this
  // without an extra DB round-trip on every request
  await supabase.auth.updateUser({
    data: { onboarding_completed: true },
  });

  revalidatePath("/", "layout");
  redirect("/upload");
}
