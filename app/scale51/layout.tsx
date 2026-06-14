import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, Caveat } from "next/font/google";
import "./scale51.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
  variable: "--font-marker",
});

export const metadata: Metadata = {
  title: "Scale51 Media — The Growth Playground",
  description:
    "Done-for-you content, ads, and funnels that fill your calendar with ready-to-buy calls. Growth that feels like play, hits like math.",
};

export default function Scale51Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`${fraunces.variable} ${hanken.variable} ${caveat.variable} font-body`}>
      {children}
    </div>
  );
}
