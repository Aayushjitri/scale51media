import { Reveal, RevealGroup, RevealItem } from "./Reveal";

const DELIVERABLES = [
  "Content blueprint",
  "DFY scripts",
  "Ad architecture",
  "Meta + YouTube campaigns",
  "Funnel / VSL",
  "Retargeting",
  "Live dashboard",
  "Weekly strategy + a real team",
];

export function Offer() {
  return (
    <section id="offer" className="min-h-dvh snap-start flex flex-col items-center justify-center bg-p-sunbeam px-6 py-20 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <p className="eyebrow text-p-ink/60">What We Build For You</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-6 max-w-3xl text-4xl text-p-ink sm:text-5xl md:text-6xl">
            The 7-Figure Creator Engine.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="body-copy mt-8 max-w-2xl text-base text-p-ink/70 md:text-lg">
            A whole done-for-you appointment machine — content, ads, funnels,
            and follow-up — built and run by our crew. Qualified calls just...
            show up. Your job: be brilliant on the call.
          </p>
        </Reveal>

        <RevealGroup className="mt-16 flex flex-wrap gap-4">
          {DELIVERABLES.map((item, i) => (
            <RevealItem key={item}>
              <span
                className={`sticker wiggle-hover inline-block bg-p-cream px-6 py-3 text-sm font-bold text-p-ink ${
                  i % 2 === 0 ? "-rotate-2" : "rotate-2"
                }`}
              >
                {item}
              </span>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.1}>
          <p className="headline mt-20 text-2xl italic text-p-ink/80 sm:text-3xl">
            Four jobs. One crew. Zero chaos for you.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
