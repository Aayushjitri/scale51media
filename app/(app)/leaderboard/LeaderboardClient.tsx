"use client";

import { useState } from "react";
import ShareRankButton from "./ShareRankButton";

export type LeaderboardRow = {
  user_id: string;
  name: string;
  city: string | null;
  state: string | null;
  overall_score: number;
  face_shape: string;
  card_tier: "bronze" | "silver" | "gold" | "elite";
  national_rank: number;
  state_rank: number;
  city_rank: number;
};

const TIER_BADGE: Record<string, string> = {
  bronze: "bg-[#CD7F32]/15 text-[#A9692A]",
  silver: "bg-[#C0C0C0]/25 text-[#8A8A8A]",
  gold:   "bg-accent/20 text-accent-dark",
  elite:  "bg-ink/10 text-ink",
};

const RANK_BORDER: Record<number, string> = {
  1: "border-l-4 border-accent",
  2: "border-l-4 border-[#C0C0C0]",
  3: "border-l-4 border-[#CD7F32]",
};

const RANK_COLOR: Record<number, string> = {
  1: "text-accent-dark",
  2: "text-[#8A8A8A]",
  3: "text-[#A9692A]",
};

function medal(rank: number): string | null {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return null;
}

const TABS = [
  { key: "city", label: "My City" },
  { key: "state", label: "My State" },
  { key: "national", label: "All India" },
] as const;

type TabKey = typeof TABS[number]["key"];

export default function LeaderboardClient({
  userId,
  stats,
  stateRows,
  cityRows,
  nationalRows,
}: {
  userId: string;
  stats: {
    name: string;
    score: number;
    tier: string;
    state: string | null;
    city: string | null;
    stateRank: number | null;
    cityRank: number | null;
    nationalRank: number;
  };
  stateRows: LeaderboardRow[];
  cityRows: LeaderboardRow[];
  nationalRows: LeaderboardRow[];
}) {
  const [tab, setTab] = useState<TabKey>("city");

  return (
    <div className="flex flex-col gap-6">
      {/* Your stats — hero */}
      <div className="rounded-card bg-gradient-to-br from-accent/30 via-accent/10 to-cream shadow-card p-5 flex flex-col gap-4 animate-fade-slide-up [animation-delay:0.05s] [animation-fill-mode:both]">
        <div>
          <p className="caption">Your Rank</p>
          <p className="score-text mt-1 leading-none tabular-nums">#{stats.cityRank ?? stats.stateRank ?? stats.nationalRank}</p>
          <p className="text-sm text-muted mt-1">
            {[stats.state, stats.city].filter(Boolean).join(" • ") || "India"}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <StatBox label="Score" value={`${stats.score}`} />
          <StatBox label="State Rank" value={stats.stateRank ? `#${stats.stateRank}` : "—"} />
          <StatBox label="National" value={`#${stats.nationalRank}`} />
        </div>
        <ShareRankButton
          name={stats.name}
          score={stats.score}
          tier={stats.tier}
          rank={stats.stateRank ?? stats.nationalRank}
          place={stats.state ?? "India"}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-line animate-fade-slide-up [animation-delay:0.1s] [animation-fill-mode:both]">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative pb-2.5 text-sm font-semibold transition-colors ${
              tab === t.key ? "text-ink" : "text-light"
            }`}
          >
            {t.label}
            {tab === t.key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div key={tab} className="animate-slide-fwd flex flex-col gap-2">
        {tab === "state" && (
          <TabContent
            rows={stateRows}
            userId={userId}
            place={stats.state}
            placeLabel="state"
            rank={stats.stateRank}
            showState={false}
          />
        )}
        {tab === "city" && (
          <TabContent
            rows={cityRows}
            userId={userId}
            place={stats.city}
            placeLabel="city"
            rank={stats.cityRank}
            showState={false}
          />
        )}
        {tab === "national" && (
          <TabContent
            rows={nationalRows}
            userId={userId}
            place="India"
            placeLabel="country"
            rank={stats.nationalRank}
            showState
          />
        )}
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-input bg-surface/70 p-3 text-center">
      <p className="text-lg font-bold text-ink tabular-nums">{value}</p>
      <p className="text-[10px] text-muted uppercase tracking-wider mt-0.5">{label}</p>
    </div>
  );
}

function TabContent({
  rows,
  userId,
  place,
  placeLabel,
  rank,
  showState,
}: {
  rows: LeaderboardRow[];
  userId: string;
  place: string | null;
  placeLabel: string;
  rank: number | null;
  showState: boolean;
}) {
  if (placeLabel !== "country" && !place) {
    return (
      <div className="rounded-card bg-surface shadow-card p-6 text-center">
        <p className="text-ink font-semibold text-sm">No {placeLabel} on file</p>
        <p className="text-muted text-xs mt-1">
          Add your {placeLabel} to your profile to see local rankings.
        </p>
      </div>
    );
  }

  return (
    <>
      {place && (
        <p className="text-xs text-muted px-1">
          You are ranked <span className="text-accent-dark font-bold">#{rank}</span> in {place}
        </p>
      )}
      <div className="flex flex-col gap-2">
        {rows.map((row, i) => {
          const rankNum = placeLabel === "state" ? row.state_rank : placeLabel === "city" ? row.city_rank : row.national_rank;
          const isMe = row.user_id === userId;
          return (
            <div
              key={row.user_id}
              style={{ animationDelay: `${i * 0.03}s` }}
              className={`animate-fade-slide-up [animation-fill-mode:both] flex items-center gap-3 p-3 rounded-card shadow-card transition-colors ${
                isMe ? "bg-accent/10" : "bg-surface"
              } ${RANK_BORDER[rankNum] ?? ""}`}
            >
              <span className={`w-8 text-center text-sm font-bold shrink-0 ${RANK_COLOR[rankNum] ?? "text-muted"}`}>
                {medal(rankNum) ?? `#${rankNum}`}
              </span>
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent-dark shrink-0">
                {row.name[0]?.toUpperCase() ?? "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${isMe ? "text-accent-dark" : "text-ink"}`}>
                  {row.name}{isMe && " (You)"}
                </p>
                <p className="text-[11px] text-muted truncate">
                  {showState ? [row.city, row.state].filter(Boolean).join(", ") : row.city ?? ""}
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded-pill text-[10px] font-bold capitalize shrink-0 ${TIER_BADGE[row.card_tier]}`}>
                {row.card_tier}
              </span>
              <span className="text-sm font-bold text-ink w-8 text-right shrink-0 tabular-nums">{row.overall_score}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}
