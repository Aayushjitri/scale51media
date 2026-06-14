import { Reveal } from "./Reveal";
import { MagneticButton } from "./MagneticButton";

export function Guarantee() {
  return (
    <section className="min-h-dvh snap-start flex flex-col items-center justify-center bg-p-mint/25 px-6 py-20 md:px-10">
      <div className="mx-auto max-w-4xl text-center">
        <Reveal>
          <p className="eyebrow text-p-mint">The Pinky Promise 🤝</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-6 text-3xl text-p-ink sm:text-4xl md:text-5xl">
            Minimum appointments, guaranteed. And we work{" "}
            <span className="italic text-p-tangerine">free</span> until you
            win.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="body-copy mx-auto mt-8 max-w-2xl text-base text-p-ink/70 md:text-lg">
            You get a guaranteed minimum of qualified appointments. Miss it,
            and we keep going at zero cost till we hit it. You don&apos;t pay
            for effort — you pay when the engine pays you.
          </p>
        </Reveal>
        <Reveal delay={0.22}>
          <p className="sticker scribble mx-auto mt-10 inline-block -rotate-2 bg-p-cream px-6 py-3 text-2xl text-p-ink">
            our money&apos;s on your results
          </p>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="mt-12">
            <MagneticButton
              href="#apply"
              className="btn-primary body-copy inline-block rounded-full px-8 py-4 text-sm"
            >
              Book a Strategy Call
            </MagneticButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
