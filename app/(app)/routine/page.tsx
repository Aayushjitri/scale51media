import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SunIcon, MoonIcon, SparklesIcon } from "@heroicons/react/24/outline";
import type { AveragedMetrics } from "@/lib/face-analysis";
import type { SkinMetrics } from "@/lib/skin-analysis";
import { buildRoutine, type RoutineProfile, type Step } from "@/lib/routine";
import SaveRoutineButton from "./SaveRoutineButton";
import BottomNav from "@/components/BottomNav";

export default async function RoutinePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: face }, { data: profile }] = await Promise.all([
    supabase
      .from("face_analyses")
      .select(
        "face_shape,jawline_score,eye_spacing_score,symmetry_score,structure_score," +
        "forehead_size,nose_ratio,lip_ratio,cheekbone_definition," +
        "skin_score,skin_texture,acne_level,dark_circles,skin_oiliness"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from("user_profiles")
      .select("skin_type,sleep_hours,water_intake,diet_type,stress_level,activity_level,grooming_goal,face_wash_frequency,substance_use")
      .eq("user_id", user.id)
      .single(),
  ]);

  if (!face) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 bg-cream">
        <div className="flex flex-col items-center gap-5 text-center max-w-xs bg-surface rounded-card shadow-card p-8">
          <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center">
            <SunIcon className="w-7 h-7 text-accent-dark" />
          </div>
          <p className="heading-s">No routine yet</p>
          <p className="text-sm text-muted">Complete a face scan to get your personalised AM/PM routine.</p>
          <Link href="/upload" className="px-6 py-3 rounded-pill bg-accent text-ink font-bold text-sm shadow-accent active:scale-[0.97] transition-transform">
            Scan Now →
          </Link>
        </div>
        <BottomNav />
      </main>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const f = face as any;
  const avgFace: AveragedMetrics = {
    faceShape:           f.face_shape,
    jawlineScore:        f.jawline_score,
    eyeSpacingScore:     f.eye_spacing_score,
    symmetryScore:       f.symmetry_score,
    structureScore:      f.structure_score,
    foreheadSize:        f.forehead_size        ?? "medium",
    noseRatio:           f.nose_ratio           ?? "balanced",
    lipRatio:            f.lip_ratio            ?? "balanced",
    cheekboneDefinition: f.cheekbone_definition ?? "medium",
  };

  const skin: SkinMetrics | null = f.skin_score != null ? {
    skinScore:    f.skin_score,
    skinTexture:  f.skin_texture,
    acneLevel:    f.acne_level,
    darkCircles:  f.dark_circles,
    skinOiliness: f.skin_oiliness,
  } : null;

  const routineProfile = (profile as RoutineProfile | null) ?? null;
  const { morning, night, sleepTip, lifestyleTips, faceTips } = buildRoutine(avgFace, skin, routineProfile);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";

  return (
    <main className="min-h-screen bg-cream pb-28">
      <div className="w-full max-w-md mx-auto px-6 pt-12 flex flex-col gap-8">
        <div className="flex items-start justify-between gap-3 animate-fade-slide-up">
          <div>
            <p className="caption">{greeting}</p>
            <h1 className="heading-l mt-1">My Routine</h1>
            <p className="body-text text-muted mt-1">Personalised for your face & lifestyle.</p>
          </div>
          <SaveRoutineButton />
        </div>

        {/* Face-specific grooming tips */}
        {faceTips.length > 0 && (
          <section className="flex flex-col gap-3 animate-fade-slide-up [animation-delay:0.05s] [animation-fill-mode:both]">
            <div className="flex items-center gap-2">
              <SparklesIcon className="w-5 h-5 text-accent-dark" />
              <h2 className="heading-s capitalize">For your {avgFace.faceShape} face</h2>
            </div>
            <div className="flex flex-col gap-2">
              {faceTips.map((tip, i) => (
                <div key={i} className="flex gap-3 items-start p-4 rounded-card bg-surface shadow-card">
                  <span className="text-lg shrink-0 mt-0.5">{tip.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{tip.title}</p>
                    <p className="text-xs text-muted mt-0.5 leading-relaxed">{tip.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Morning Routine */}
        <section className="flex flex-col gap-1 animate-fade-slide-up [animation-delay:0.1s] [animation-fill-mode:both]">
          <div className="flex items-center gap-2 mb-3">
            <SunIcon className="w-5 h-5 text-accent-dark" />
            <h2 className="heading-s">Morning</h2>
            <span className="ml-auto caption">~5 min</span>
          </div>
          <Timeline steps={morning} />
        </section>

        {/* Night Routine */}
        <section className="flex flex-col gap-1 animate-fade-slide-up [animation-delay:0.15s] [animation-fill-mode:both]">
          <div className="flex items-center gap-2 mb-3">
            <MoonIcon className="w-5 h-5 text-accent-dark" />
            <h2 className="heading-s">Evening</h2>
            <span className="ml-auto caption">~8 min</span>
          </div>
          <Timeline steps={night} />
          {sleepTip && (
            <div className="mt-3 flex gap-3 items-start p-4 rounded-card bg-surface shadow-card border-l-4 border-accent">
              <span className="text-lg shrink-0 mt-0.5">😴</span>
              <p className="text-xs text-muted leading-relaxed">{sleepTip}</p>
            </div>
          )}
        </section>

        {/* Lifestyle tips */}
        <section className="flex flex-col gap-3 animate-fade-slide-up [animation-delay:0.2s] [animation-fill-mode:both]">
          <div className="flex items-center gap-2">
            <span className="text-lg">💡</span>
            <h2 className="heading-s">Lifestyle Tips</h2>
          </div>
          <div className="flex flex-col gap-2">
            {lifestyleTips.map((tip, i) => (
              <div key={i} className="flex gap-3 items-start p-4 rounded-card bg-surface shadow-card border-l-4 border-accent">
                <span className="text-lg shrink-0 mt-0.5">✨</span>
                <p className="text-xs text-muted leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="caption text-center pb-4">
          Routine updates after each analysis scan
        </p>
      </div>

      <BottomNav />
    </main>
  );
}

function Timeline({ steps }: { steps: Step[] }) {
  return (
    <div className="flex flex-col">
      {steps.map((step, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="relative w-10 h-10 rounded-full bg-accent flex items-center justify-center text-base shrink-0 font-bold text-ink">
              {i + 1}
            </div>
            {i < steps.length - 1 && <div className="w-px flex-1 my-1 bg-line" />}
          </div>
          <div className="pb-5 flex-1 bg-surface shadow-card rounded-card p-4 -mt-1 mb-1">
            <div className="flex items-center gap-2">
              <span className="text-base">{step.icon}</span>
              <p className="text-sm font-semibold text-ink">{step.title}</p>
            </div>
            <p className="text-xs text-muted mt-1.5 leading-relaxed">{step.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
