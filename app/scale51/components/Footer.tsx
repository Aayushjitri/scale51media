const LINKS = [
  { label: "The Magic", href: "#system" },
  { label: "Results", href: "#results" },
  { label: "Offer", href: "#offer" },
  { label: "Team", href: "#team" },
];

const SOCIALS = ["Instagram", "YouTube", "LinkedIn"];

export function Footer() {
  return (
    <footer className="bg-p-mint px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="flex items-center gap-1 display-num text-lg font-bold tracking-tight text-p-cream">
            SCALE
            <span className="sticker inline-flex -rotate-6 items-center justify-center bg-p-tangerine px-2 py-0.5 text-p-cream">
              51
            </span>{" "}
            MEDIA
          </p>
          <p className="body-copy mt-3 max-w-xs text-sm text-p-cream/50">
            Growth that feels like play, hits like math.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="body-copy text-sm font-medium text-p-cream/60 transition-colors duration-300 hover:text-p-cream"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {SOCIALS.map((social) => (
            <a
              key={social}
              href="#"
              className="body-copy text-sm font-medium text-p-cream/60 transition-colors duration-300 hover:text-p-cream"
            >
              {social}
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-7xl border-t border-p-cream/10 pt-8">
        <p className="body-copy text-xs text-p-cream/35">
          © 2026 Scale51 Media · made with way too much coffee &amp; confetti ☕🎉
        </p>
      </div>
    </footer>
  );
}
