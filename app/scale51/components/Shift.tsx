import { Reveal } from "./Reveal";

export function Shift() {
  return (
    <section className="min-h-dvh snap-start flex flex-col items-center justify-center bg-p-tangerine px-6 py-20 text-center md:px-10">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <p className="headline text-2xl text-p-cream/70 sm:text-3xl md:text-4xl">
            Most agencies hand you content. Or ads.
          </p>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="headline mt-6 text-4xl text-p-cream sm:text-5xl md:text-7xl">
            We hand you the machine that makes both go{" "}
            <span className="italic text-p-sunbeam">BOOM. 💥</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
