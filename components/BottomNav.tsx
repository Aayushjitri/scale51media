"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  HomeIcon as HomeOutline,
  CameraIcon as CameraOutline,
  SunIcon as SunOutline,
  UserIcon as UserOutline,
} from "@heroicons/react/24/outline";
import {
  HomeIcon as HomeSolid,
  SunIcon as SunSolid,
  UserIcon as UserSolid,
} from "@heroicons/react/24/solid";

const TABS = [
  { href: "/home", label: "Home", Outline: HomeOutline, Solid: HomeSolid },
  { href: "/upload", label: "Scan", Outline: CameraOutline, Solid: CameraOutline },
  { href: "/routine", label: "Routine", Outline: SunOutline, Solid: SunSolid },
  { href: "/leaderboard", label: "Profile", Outline: UserOutline, Solid: UserSolid },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 h-[72px] bg-surface border-t border-line">
      <div className="max-w-md mx-auto h-full grid grid-cols-4">
        {TABS.map(({ href, label, Outline, Solid }) => {
          const active = pathname === href || pathname?.startsWith(href + "/");
          const Icon = active ? Solid : Outline;

          if (label === "Scan") {
            return (
              <Link key={href} href={href} className="flex flex-col items-center justify-center gap-1">
                <motion.div
                  animate={{ scale: active ? 1.15 : 1 }}
                  whileTap={{ scale: 0.97 }}
                  className="w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-accent -mt-6 border-4 border-surface"
                >
                  <Icon className="w-6 h-6 text-ink" />
                </motion.div>
              </Link>
            );
          }

          return (
            <Link key={href} href={href} className="flex flex-col items-center justify-center gap-1">
              <motion.div animate={{ scale: active ? 1.15 : 1 }} whileTap={{ scale: 0.97 }}>
                <Icon className={`w-6 h-6 ${active ? "text-accent-dark" : "text-light"}`} />
              </motion.div>
              <span className={`text-[10px] font-medium ${active ? "text-accent-dark" : "text-light"}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
