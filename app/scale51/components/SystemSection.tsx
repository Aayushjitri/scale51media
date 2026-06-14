"use client";

import { motion } from "framer-motion";
import { Reveal, RevealGroup, RevealItem } from "./Reveal";

function Dial({ percent, color }: { percent: number; color: string }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  return (
    <div className="relative h-44 w-44 shrink-0">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="rgba(14,11,26,0.08)"
          strokeWidth="14"
        />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease: [0.2, 0.7, 0.2, 1], delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="display-num text-4xl text-p-ink">{percent}%</span>
      </div>
    </div>
  );
}

export function SystemSection() {
  return (
    <section id="system" className="min-h-dvh snap-start flex flex-col items-center justify-center bg-p-cream px-6 py-20 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <p className="eyebrow text-p-tangerine">The Scale51 Growth Engine™</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-6 max-w-3xl text-4xl text-p-ink sm:text-5xl md:text-6xl">
            Two engines. One gloriously unfair advantage.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="body-copy mt-8 max-w-2xl text-base text-p-ink/70 md:text-lg">
            Organic builds the love. Paid buys the reach. Apart, they sputter.
            Together, they compound — warm fans make ads cheap, ads make more
            warm fans. Round and round the money goes.
          </p>
        </Reveal>

        <RevealGroup className="mt-20 grid grid-cols-1 gap-8 md:grid-cols-2">
          <RevealItem>
            <div className="sticker flex h-full flex-col items-center gap-6 bg-p-mint/20 p-10 text-center md:flex-row md:text-left">
              <Dial percent={40} color="#16C79A" />
              <div>
                <h3 className="headline text-2xl text-p-ink">
                  Organic — The Authority Engine
                </h3>
                <p className="body-copy mt-3 text-sm text-p-ink/65">
                  Daily content that positions you as the obvious choice —
                  building trust and inbound interest at zero marginal cost.
                </p>
              </div>
            </div>
          </RevealItem>
          <RevealItem>
            <div className="sticker flex h-full flex-col items-center gap-6 bg-p-bubblegum/25 p-10 text-center md:flex-row md:text-left">
              <Dial percent={60} color="#FF5C39" />
              <div>
                <h3 className="headline text-2xl text-p-ink">
                  Paid — The Acquisition Engine
                </h3>
                <p className="body-copy mt-3 text-sm text-p-ink/65">
                  Targeted ad campaigns that put your offer in front of
                  ready-to-buy prospects, on demand and at scale.
                </p>
              </div>
            </div>
          </RevealItem>
        </RevealGroup>

        <Reveal delay={0.1}>
          <p className="headline mt-20 max-w-3xl text-2xl italic text-p-ink/80 sm:text-3xl">
            Organic builds trust. Paid buys reach. Together,{" "}
            <span className="text-p-tangerine">growth</span> compounds. 🔁
          </p>
        </Reveal>
      </div>
    </section>
  );
}
