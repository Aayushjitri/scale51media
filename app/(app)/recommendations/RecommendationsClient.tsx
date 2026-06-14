"use client";

import { useState } from "react";
import type { RecommendedProduct } from "@/lib/recommendations";

const BUDGETS = [
  { label: "₹500", ceiling: 500 },
  { label: "₹1500", ceiling: 1500 },
  { label: "₹3000+", ceiling: Infinity },
];

export default function RecommendationsClient({
  products,
  defaultCeiling,
}: {
  products: RecommendedProduct[];
  defaultCeiling: number;
}) {
  const initialIdx = BUDGETS.findIndex(b => b.ceiling === defaultCeiling);
  const [budgetIdx, setBudgetIdx] = useState(initialIdx >= 0 ? initialIdx : 1);

  const ceiling = BUDGETS[budgetIdx].ceiling;
  const filtered = products.filter(p => p.price_inr <= ceiling).slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      {/* Budget selector */}
      <div className="flex gap-2 animate-fade-slide-up [animation-delay:0.05s] [animation-fill-mode:both]">
        {BUDGETS.map((b, i) => (
          <button
            key={b.label}
            onClick={() => setBudgetIdx(i)}
            className={`flex-1 py-2.5 rounded-pill text-sm font-semibold transition-all active:scale-[0.97] ${
              budgetIdx === i
                ? "bg-accent text-ink shadow-accent"
                : "bg-surface shadow-card text-muted"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Product list */}
      {filtered.length ? (
        <div className="flex flex-col gap-3">
          {filtered.map((p, i) => (
            <div
              key={p.id}
              style={{ animationDelay: `${0.1 + i * 0.05}s` }}
              className="animate-fade-slide-up [animation-fill-mode:both] rounded-card bg-surface shadow-card p-4 flex gap-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image_url} alt={p.name} className="w-[60px] h-[60px] rounded-input object-cover bg-[#F5F5F5] shrink-0" />
              <div className="flex flex-col flex-1 min-w-0 gap-1">
                <div>
                  <p className="text-ink font-semibold text-sm leading-snug truncate">{p.name}</p>
                  <p className="text-muted text-xs">{p.brand} · ₹{p.price_inr}</p>
                </div>
                <p className="text-muted text-xs leading-relaxed italic">
                  <span className="not-italic font-semibold text-ink">Why for you: </span>
                  {p.reason}
                </p>
              </div>
              <a
                href={p.buy_link}
                target="_blank"
                rel="noopener noreferrer"
                className="self-center shrink-0 px-4 py-2 rounded-pill bg-accent text-ink font-bold text-xs shadow-accent active:scale-[0.97] transition-transform"
              >
                Buy →
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-card bg-surface shadow-card p-6 text-center">
          <p className="text-ink font-semibold text-sm">No products in this budget yet</p>
          <p className="text-muted text-xs mt-1">Try a higher budget tier.</p>
        </div>
      )}
    </div>
  );
}
