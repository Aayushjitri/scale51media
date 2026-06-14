"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Reveal, RevealGroup, RevealItem } from "./Reveal";

const TEAM = [
  {
    name: "Aayush Tripathi",
    title: "Founder & Chief Mischief Officer",
    role: "Founder",
    bio: "Took Scale51 from $0 to $14K/month in 6 months with the exact system we build for you.",
    image: "/scale51/team-aayush.png",
    bg: "bg-p-sunbeam",
    rotate: -3,
  },
  {
    name: "Divyana Sharma",
    title: "Keeper of Chaos & Calendars",
    role: "Ops Manager",
    bio: "Makes sure every moving part of the machine actually moves — on time, every time.",
    image: "/scale51/team-member-3.jpeg",
    bg: "bg-p-bubblegum",
    rotate: 2,
  },
  {
    name: "Supratim Bera",
    title: "Story Alchemist",
    role: "Editor",
    bio: "Turns raw footage into the clips your audience can't scroll past.",
    image: "/scale51/team-member-2.jpeg",
    bg: "bg-p-mint",
    rotate: 2,
  },
  {
    name: "Yashwant",
    title: "Frame-by-Frame Magician",
    role: "Lead Editor",
    bio: "Obsesses over every cut, beat, and caption so your content hits different.",
    image: "/scale51/team-yashwant.png",
    bg: "bg-p-tangerine",
    rotate: -3,
  },
];

export function Team() {
  return (
    <section
      id="team"
      className="min-h-dvh snap-start flex flex-col items-center justify-center bg-p-cream px-6 py-20 md:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="eyebrow text-p-tangerine">Meet The Crew</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="headline mt-4 max-w-3xl text-3xl text-p-ink sm:text-4xl md:text-5xl">
            The humans behind the machine. 🎉
          </h2>
        </Reveal>

        <RevealGroup className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
          {TEAM.map((member) => (
            <RevealItem key={member.name}>
              <motion.div
                whileHover={{ rotate: 0, scale: 1.02 }}
                style={{ rotate: member.rotate }}
                className="sticker overflow-hidden bg-p-cream"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div
                    className={`sticker absolute -right-3 -top-3 rotate-6 px-3 py-1 ${member.bg}`}
                  >
                    <p className="scribble text-lg text-p-ink">{member.role}</p>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="headline text-xl text-p-ink md:text-2xl">
                    {member.name}
                  </h3>
                  <p className="scribble mt-1 text-lg text-p-tangerine md:text-xl">
                    {member.title}
                  </p>
                  <p className="body-copy mt-2 text-sm text-p-ink/65">
                    {member.bio}
                  </p>
                </div>
              </motion.div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
