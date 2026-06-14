"use client";

import { useEffect, useState } from "react";
import { MagneticButton } from "./MagneticButton";

const LINKS = [
  { label: "The Magic", href: "#system" },
  { label: "Results", href: "#results" },
  { label: "Offer", href: "#offer" },
  { label: "Team", href: "#team" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const container = document.getElementById("scroll-container");
    const target: Window | HTMLElement = container ?? window;
    const onScroll = () => {
      const y = container ? container.scrollTop : window.scrollY;
      setScrolled(y > 40);
    };
    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled ? "nav-frosted" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
        <a href="#top" className="flex items-center gap-1 display-num text-lg font-bold tracking-tight text-p-ink">
          SCALE
          <span className="sticker inline-flex -rotate-6 items-center justify-center bg-p-tangerine px-2 py-0.5 text-p-cream">
            51
          </span>
        </a>

        <div className="hidden items-center gap-10 md:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="body-copy text-sm font-medium text-p-ink/70 transition-colors duration-300 hover:text-p-ink"
            >
              {link.label}
            </a>
          ))}
        </div>

        <MagneticButton
          href="#apply"
          className="btn-primary inline-block rounded-full px-6 py-2.5 text-sm body-copy"
        >
          Let&apos;s Play →
        </MagneticButton>
      </nav>
    </header>
  );
}
