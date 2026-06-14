"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { UserCircleIcon } from "@heroicons/react/24/solid";

export default function RootPage() {
  return (
    <main className="relative min-h-screen bg-cream flex flex-col">
      {/* Top ~55% — face image placeholder with bottom fade */}
      <div className="relative h-[55vh] w-full overflow-hidden bg-gradient-to-br from-accent/50 via-accent/20 to-cream flex items-center justify-center">
        <UserCircleIcon className="w-56 h-56 text-ink/10" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-cream" />
      </div>

      {/* Bottom content */}
      <div className="flex-1 flex flex-col px-6 pb-10 -mt-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex flex-col gap-3"
        >
          <p className="caption">Smart Grooming. Real Results.</p>
          <h1 className="heading-xl leading-[1.1]">
            Discover What Your<br />Face Truly Needs
          </h1>
        </motion.div>

        <div className="flex-1 min-h-10" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
          className="flex flex-col gap-4"
        >
          <Link
            href="/signup"
            className="w-full py-4 rounded-pill bg-accent text-ink font-bold text-center shadow-accent animate-pulse-glow active:scale-[0.97] transition-transform"
          >
            Get Started →
          </Link>
          <Link href="/login" className="text-center text-sm text-muted">
            Already have an account? <span className="font-semibold text-ink">Sign In</span>
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
