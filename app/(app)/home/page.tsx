import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  ChartBarIcon,
  LightBulbIcon,
  IdentificationIcon,
  SunIcon,
  TrophyIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import BottomNav from "@/components/BottomNav";

const QUICK_LINKS = [
  { href: "/analysis", icon: ChartBarIcon, label: "Analysis", desc: "Your full breakdown" },
  { href: "/recommendations", icon: LightBulbIcon, label: "Tips", desc: "Personalised advice" },
  { href: "/card", icon: IdentificationIcon, label: "FaceCard", desc: "Your shareable rating" },
  { href: "/routine", icon: SunIcon, label: "Routine", desc: "AM / PM steps" },
];

export default async function HomePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let firstName = "";
  let overall: number | null = null;

  if (user) {
    const [{ data: profile }, { data: analysis }] = await Promise.all([
      supabase.from("profiles").select("name").eq("id", user.id).single(),
      supabase
        .from("face_analyses")
        .select("structure_score,skin_score")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single(),
    ]);

    firstName = profile?.name?.split(" ")[0] ?? "";

    if (analysis) {
      const s = analysis.structure_score ?? 5;
      const sk = analysis.skin_score ?? s;
      overall = Math.round(Math.max(50, Math.min(99, (s * 0.6 + sk * 0.4) * 9.9)));
    }
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";

  return (
    <main className="min-h-screen bg-cream pb-28">
      <div className="w-full max-w-md mx-auto px-6 pt-12 flex flex-col gap-8">
        {/* Greeting */}
        <div className="animate-fade-slide-up">
          <p className="caption">{greeting}</p>
          <h1 className="heading-l mt-1">
            {firstName ? `Hey, ${firstName} 👋` : "Welcome"}
          </h1>
          <p className="body-text text-muted mt-1">Ready for your next skin check?</p>
        </div>

        {/* Score card / CTA */}
        {overall !== null ? (
          <Link
            href="/card"
            className="animate-fade-slide-up [animation-delay:0.05s] [animation-fill-mode:both] bg-surface rounded-card shadow-card p-5 flex items-center justify-between active:scale-[0.97] transition-transform"
          >
            <div>
              <p className="caption">Your Overall</p>
              <p className="score-text mt-1 leading-none tabular-nums text-ink">{overall}</p>
              <p className="text-sm text-muted mt-2">Tap to view your FaceCard →</p>
            </div>
            <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
              <IdentificationIcon className="w-8 h-8 text-accent-dark" />
            </div>
          </Link>
        ) : (
          <Link
            href="/upload"
            className="animate-fade-slide-up [animation-delay:0.05s] [animation-fill-mode:both] w-full py-4 rounded-pill bg-accent text-ink font-bold text-center shadow-accent active:scale-[0.97] transition-transform"
          >
            Scan Your Face →
          </Link>
        )}

        {overall !== null && (
          <Link
            href="/upload"
            className="animate-fade-slide-up [animation-delay:0.1s] [animation-fill-mode:both] w-full py-3.5 rounded-pill bg-surface shadow-card text-ink font-semibold text-center text-sm active:scale-[0.97] transition-transform"
          >
            Rescan to update score
          </Link>
        )}

        {/* Quick links grid */}
        <div className="grid grid-cols-2 gap-3">
          {QUICK_LINKS.map(({ href, icon: Icon, label, desc }, i) => (
            <Link
              key={href}
              href={href}
              style={{ animationDelay: `${0.1 + i * 0.05}s` }}
              className="animate-fade-slide-up [animation-fill-mode:both] bg-surface rounded-card shadow-card p-4 active:scale-[0.97] transition-transform"
            >
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                <Icon className="w-5 h-5 text-accent-dark" />
              </div>
              <p className="mt-3 font-semibold text-sm text-ink">{label}</p>
              <p className="text-xs text-muted mt-0.5">{desc}</p>
            </Link>
          ))}
        </div>

        {/* Leaderboard banner */}
        <Link
          href="/leaderboard"
          className="animate-fade-slide-up [animation-delay:0.3s] [animation-fill-mode:both] bg-surface rounded-card shadow-card p-4 flex items-center gap-3 active:scale-[0.97] transition-transform"
        >
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
            <TrophyIcon className="w-5 h-5 text-accent-dark" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm text-ink">Leaderboard</p>
            <p className="text-xs text-muted">See top scores this week</p>
          </div>
          <ArrowRightIcon className="w-4 h-4 text-light" />
        </Link>
      </div>

      <BottomNav />
    </main>
  );
}
