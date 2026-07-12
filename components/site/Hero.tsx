"use client";

import { motion, useScroll, useTransform } from "framer-motion";

const FLOATERS = [
  { emoji: "🍕", x: "6%", y: "18%", size: "text-6xl", speed: 90, spin: -8 },
  { emoji: "🍔", x: "88%", y: "12%", size: "text-7xl", speed: 140, spin: 10 },
  { emoji: "🥗", x: "78%", y: "62%", size: "text-5xl", speed: 60, spin: -12 },
  { emoji: "🍜", x: "12%", y: "66%", size: "text-6xl", speed: 120, spin: 14 },
  { emoji: "🍣", x: "45%", y: "8%", size: "text-5xl", speed: 70, spin: -6 },
  { emoji: "🍰", x: "62%", y: "74%", size: "text-5xl", speed: 100, spin: 8 },
];

export function Hero({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const { scrollY } = useScroll();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#ff5200] via-[#fc8019] to-[#ffa423]">
      {/* Parallax food — each floats at its own speed as you scroll */}
      {FLOATERS.map((f) => (
        <ParallaxEmoji key={f.emoji} floater={f} scrollY={scrollY} />
      ))}

      <div className="relative mx-auto max-w-4xl px-6 pb-28 pt-20 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-4xl font-extrabold leading-tight text-white drop-shadow-sm sm:text-6xl"
        >
          Hungry?
          <br />
          Your neighborhood delivers.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mx-auto mt-4 max-w-xl text-lg font-medium text-orange-50"
        >
          Order from the best local restaurants and watch your food travel to
          your door — live.
        </motion.p>

        {/* Location + search, Swiggy-style */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 sm:flex-row"
        >
          <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3.5 text-sm font-semibold text-[#282c3f] shadow-lg sm:w-56">
            <span className="text-[#fc8019]">📍</span> MG Road, Bangalore
          </div>
          <div className="flex flex-1 items-center gap-3 rounded-2xl bg-white px-5 py-3.5 shadow-lg">
            <span className="text-[#93959f]">🔍</span>
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search for restaurant, cuisine or a dish"
              className="w-full bg-transparent text-sm font-medium text-[#282c3f] outline-none placeholder:text-[#93959f]"
            />
          </div>
        </motion.div>
      </div>

      {/* Soft wave into the white section below */}
      <svg
        viewBox="0 0 1440 60"
        className="block w-full text-white"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,32 C240,64 480,0 720,16 C960,32 1200,64 1440,32 L1440,60 L0,60 Z"
        />
      </svg>
    </section>
  );
}

function ParallaxEmoji({
  floater,
  scrollY,
}: {
  floater: (typeof FLOATERS)[number];
  scrollY: ReturnType<typeof useScroll>["scrollY"];
}) {
  const y = useTransform(scrollY, [0, 700], [0, floater.speed]);
  const rotate = useTransform(scrollY, [0, 700], [0, floater.spin * 3]);
  return (
    <motion.span
      style={{ left: floater.x, top: floater.y, y, rotate }}
      className={`pointer-events-none absolute ${floater.size} opacity-90 drop-shadow-lg`}
      aria-hidden
    >
      {floater.emoji}
    </motion.span>
  );
}
