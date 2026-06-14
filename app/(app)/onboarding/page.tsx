"use client";

import { useState, useTransition } from "react";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { saveOnboarding, type OnboardingAnswers } from "./actions";

const QUESTIONS: { key: keyof OnboardingAnswers; q: string; opts: string[] }[] = [
  {
    key: "skin_type",
    q: "How would you describe your current skin?",
    opts: ["Oily", "Dry", "Combination", "Normal", "I don't know"],
  },
  {
    key: "sleep_hours",
    q: "How many hours do you sleep on average?",
    opts: ["Less than 5 hrs", "5–6 hrs", "7–8 hrs", "More than 8 hrs"],
  },
  {
    key: "water_intake",
    q: "How much water do you drink daily?",
    opts: ["Less than 1 litre", "1–2 litres", "2–3 litres", "3+ litres"],
  },
  {
    key: "face_wash_frequency",
    q: "How often do you wash your face?",
    opts: ["Never", "Once a day", "Twice a day", "More than twice"],
  },
  {
    key: "grooming_goal",
    q: "What is your main grooming goal?",
    opts: [
      "Clear skin",
      "Better beard",
      "Improve hairstyle",
      "Overall glow-up",
      "Just curious about my score",
    ],
  },
  {
    key: "activity_level",
    q: "How active is your lifestyle?",
    opts: [
      "Mostly sitting (desk job)",
      "Moderately active",
      "Very active (gym/sports daily)",
    ],
  },
  {
    key: "diet_type",
    q: "What is your diet mostly like?",
    opts: [
      "Lots of junk/oily food",
      "Mixed (home + outside)",
      "Mostly home food",
      "Very healthy/clean diet",
    ],
  },
  {
    key: "substance_use",
    q: "Do you smoke or drink alcohol?",
    opts: ["Both", "Only smoke", "Only drink", "Neither"],
  },
  {
    key: "stress_level",
    q: "How stressed are you on most days?",
    opts: [
      "Very stressed",
      "Moderately stressed",
      "Rarely stressed",
      "Almost never stressed",
    ],
  },
  {
    key: "budget_tier",
    q: "What is your monthly grooming budget?",
    opts: ["Under ₹500", "₹500–₹1500", "₹1500–₹3000", "₹3000+"],
  },
];

const TOTAL = QUESTIONS.length;

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"fwd" | "bwd">("fwd");
  const [answers, setAnswers] = useState<Partial<OnboardingAnswers>>({});
  const [tapped, setTapped] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const q = QUESTIONS[step];
  const progressPct = ((step + 1) / TOTAL) * 100;

  function pick(opt: string) {
    if (tapped || isPending) return;
    setTapped(opt);

    setTimeout(() => {
      const next = { ...answers, [q.key]: opt } as Partial<OnboardingAnswers>;
      setAnswers(next);
      setTapped(null);

      if (step < TOTAL - 1) {
        setDir("fwd");
        setStep((s) => s + 1);
      } else {
        startTransition(() => {
          saveOnboarding(next as OnboardingAnswers);
        });
      }
    }, 220);
  }

  function back() {
    if (step === 0 || tapped || isPending) return;
    setDir("bwd");
    setStep((s) => s - 1);
  }

  const isHighlighted = (opt: string) =>
    tapped === opt || (!tapped && answers[q.key] === opt);

  return (
    <main className="min-h-screen bg-cream flex flex-col">
      {/* Fixed top progress section */}
      <div className="sticky top-0 z-10 bg-cream/95 backdrop-blur-sm px-6 pt-12 pb-4">
        <div className="w-full max-w-md mx-auto flex flex-col gap-3">
          <div className="flex items-center justify-between h-7">
            {step > 0 && !isPending ? (
              <button
                onClick={back}
                className="w-7 h-7 rounded-full bg-surface shadow-card flex items-center justify-center active:scale-[0.97] transition-transform"
              >
                <ArrowLeftIcon className="w-4 h-4 text-ink" />
              </button>
            ) : (
              <span />
            )}
            <span className="caption">
              Question {step + 1} of {TOTAL}
            </span>
            <span className="w-7" />
          </div>
          {/* Progress bar */}
          <div className="h-1.5 w-full rounded-full bg-line overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question area */}
      <div className="flex-1 flex flex-col justify-center px-6 py-8">
        <div className="w-full max-w-md mx-auto">
          {/* key forces re-mount which triggers the CSS slide animation */}
          <div
            key={`q-${step}`}
            className={`flex flex-col gap-6 ${
              dir === "fwd" ? "animate-slide-fwd" : "animate-slide-bwd"
            }`}
          >
            <h2 className="heading-l text-center leading-tight">
              {q.q}
            </h2>

            <div className="flex flex-col gap-3">
              {q.opts.map((opt) => (
                <button
                  key={opt}
                  onClick={() => pick(opt)}
                  disabled={!!tapped || isPending}
                  className={`w-full py-4 px-5 rounded-pill text-center text-[15px] font-semibold transition-all duration-150 active:scale-[0.97] ${
                    isHighlighted(opt)
                      ? "bg-accent text-ink shadow-accent"
                      : "bg-surface text-ink shadow-card"
                  } disabled:cursor-not-allowed`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Saving state */}
          {isPending && (
            <div className="flex items-center justify-center gap-2.5 mt-8 text-sm text-muted">
              <span className="w-4 h-4 rounded-full border-2 border-accent border-t-transparent animate-spin" />
              Building your profile…
            </div>
          )}
        </div>
      </div>

      {/* Bottom branding */}
      <div className="px-6 pb-8 text-center">
        <p className="caption">Your answers are private</p>
      </div>
    </main>
  );
}
