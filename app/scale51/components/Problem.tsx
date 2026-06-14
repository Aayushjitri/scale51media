import { Reveal, RevealGroup, RevealItem } from "./Reveal";
import { DoodleSquiggle } from "./Doodles";

const CARDS = [
  {
    emoji: "🎢",
    title: "Feast or famine",
    body: "A good month covers two bad ones. There's no floor — just a string of lucky launches you can't repeat on demand.",
    bg: "bg-p-sunbeam",
  },
  {
    emoji: "🧍",
    title: "You're the bottleneck",
    body: "Every lead, every DM, every follow-up runs through you. The business can't grow past the hours in your day.",
    bg: "bg-p-mint",
  },
  {
    emoji: "💨",
    title: "Ad spend that ghosts you",
    body: "Budgets get tested, tweaked, and quietly switched off. No one can tell you what actually worked — or why.",
    bg: "bg-p-bubblegum",
  },
];

export function Problem() {
  return (
    <section className="relative min-h-dvh snap-start flex flex-col items-center justify-center bg-p-bubblegum/30 px-6 py-20 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <p className="eyebrow text-p-tangerine">Be Honest...</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-6 max-w-3xl text-4xl text-p-ink sm:text-5xl md:text-6xl">
            You&apos;re amazing at your craft. Your calendar? A bit of a ghost
            town. 👻
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="body-copy mt-8 max-w-2xl text-base text-p-ink/70 md:text-lg">
            Past a few lakh a month, it&apos;s always the same story —
            referrals dry up, posting feels like guessing, and every new
            client starts from scratch. You don&apos;t need more hustle. You
            need a machine that brings the party to you.
          </p>
        </Reveal>

        <RevealGroup className="mt-20 grid grid-cols-1 gap-8 md:grid-cols-3">
          {CARDS.map((card) => (
            <RevealItem key={card.title}>
              <div className="wiggle-hover sticker flex h-full flex-col gap-4 bg-p-cream p-8">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-full ${card.bg} text-2xl`}
                >
                  {card.emoji}
                </div>
                <h3 className="headline text-2xl text-p-ink">{card.title}</h3>
                <p className="body-copy text-sm text-p-ink/65">{card.body}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <DoodleSquiggle className="mx-auto mt-16 h-6 w-32 text-p-ink/30" />
      </div>
    </section>
  );
}
