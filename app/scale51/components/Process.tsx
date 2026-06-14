import { Reveal, RevealGroup, RevealItem } from "./Reveal";

const STEPS = [
  {
    number: "01",
    emoji: "📝",
    title: "Apply",
    body: "2 mins. It tells us if we're a match made in growth-heaven.",
    bg: "bg-p-sunbeam",
  },
  {
    number: "02",
    emoji: "📞",
    title: "Strategy Call",
    body: "We map your plan live. Pure value, zero ick.",
    bg: "bg-p-mint",
  },
  {
    number: "03",
    emoji: "🛠️",
    title: "Build the Engine",
    body: "It's a fit? We start. Only 4 partners a quarter.",
    bg: "bg-p-bubblegum",
  },
];

export function Process() {
  return (
    <section className="min-h-dvh snap-start flex flex-col items-center justify-center bg-p-cream px-6 py-20 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <h2 className="headline max-w-2xl text-4xl text-p-ink sm:text-5xl md:text-6xl">
            Three steps. We&apos;re hands-on from minute one.
          </h2>
        </Reveal>

        <RevealGroup className="relative mt-20 grid grid-cols-1 gap-16 md:grid-cols-3 md:gap-10">
          <svg
            className="pointer-events-none absolute left-0 top-12 hidden h-1 w-full md:block"
            viewBox="0 0 100 1"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1="0"
              y1="0.5"
              x2="100"
              y2="0.5"
              stroke="#0E0B1A"
              strokeOpacity="0.2"
              strokeWidth="0.5"
              strokeDasharray="2,2"
            />
          </svg>
          {STEPS.map((step) => (
            <RevealItem key={step.number}>
              <div className="relative flex flex-col items-start gap-4">
                <div
                  className={`sticker flex h-14 w-14 items-center justify-center text-2xl ${step.bg}`}
                >
                  {step.emoji}
                </div>
                <span className="headline text-sm font-bold text-p-ink/40">
                  {step.number}
                </span>
                <h3 className="headline text-2xl text-p-ink">{step.title}</h3>
                <p className="body-copy text-sm text-p-ink/65">{step.body}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
