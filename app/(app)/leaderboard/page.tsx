import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { TrophyIcon } from "@heroicons/react/24/outline";
import LeaderboardClient, { type LeaderboardRow } from "./LeaderboardClient";
import BottomNav from "@/components/BottomNav";

export default async function LeaderboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: myRow } = await (supabase as any)
    .from("leaderboard_view")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!myRow) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 bg-cream">
        <div className="flex flex-col items-center gap-5 text-center max-w-xs bg-surface rounded-card shadow-card p-8">
          <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center">
            <TrophyIcon className="w-7 h-7 text-accent-dark" />
          </div>
          <p className="heading-s">You&apos;re not ranked yet</p>
          <p className="text-sm text-muted">Complete a face scan to get your score and join the leaderboard.</p>
          <Link href="/upload" className="px-6 py-3 rounded-pill bg-accent text-ink font-bold text-sm shadow-accent active:scale-[0.97] transition-transform">
            Scan Now →
          </Link>
        </div>
        <BottomNav />
      </main>
    );
  }

  const row = myRow as LeaderboardRow;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;
  const [{ data: stateRows }, { data: cityRows }, { data: nationalRows }] = await Promise.all([
    row.state
      ? sb.from("leaderboard_view").select("*").eq("state", row.state).order("state_rank").limit(50)
      : Promise.resolve({ data: [] }),
    row.city
      ? sb.from("leaderboard_view").select("*").eq("city", row.city).order("city_rank").limit(50)
      : Promise.resolve({ data: [] }),
    sb.from("leaderboard_view").select("*").order("national_rank").limit(100),
  ]);

  return (
    <main className="min-h-screen bg-cream pb-28">
      <div className="w-full max-w-md mx-auto px-6 pt-12 flex flex-col gap-6">
        <div className="animate-fade-slide-up">
          <h1 className="heading-l">Leaderboard</h1>
          <p className="body-text text-muted mt-1">See how you rank.</p>
        </div>

        <LeaderboardClient
          userId={user.id}
          stats={{
            name: row.name,
            score: row.overall_score,
            tier: row.card_tier,
            state: row.state,
            city: row.city,
            stateRank: row.state ? row.state_rank : null,
            cityRank: row.city ? row.city_rank : null,
            nationalRank: row.national_rank,
          }}
          stateRows={(stateRows ?? []) as LeaderboardRow[]}
          cityRows={(cityRows ?? []) as LeaderboardRow[]}
          nationalRows={(nationalRows ?? []) as LeaderboardRow[]}
        />
      </div>

      <BottomNav />
    </main>
  );
}
