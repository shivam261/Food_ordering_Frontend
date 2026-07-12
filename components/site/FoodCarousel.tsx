"use client";

import { motion } from "framer-motion";
import { FOOD_MOODS } from "./theme";

export function FoodCarousel({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (cuisine: string | null) => void;
}) {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-14">
      <h2 className="text-2xl font-extrabold text-[#282c3f]">
        What&apos;s on your mind?
      </h2>
      <div className="mt-6 flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none]">
        {FOOD_MOODS.map((mood, i) => {
          const active = selected === mood.cuisine;
          return (
            <motion.button
              key={mood.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              whileHover={{ y: -6, scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(active ? null : mood.cuisine)}
              className="flex shrink-0 flex-col items-center gap-2"
            >
              <span
                className={`flex h-24 w-24 items-center justify-center rounded-full text-5xl shadow-sm transition sm:h-28 sm:w-28 ${mood.bg} ${
                  active ? "ring-4 ring-[#fc8019] ring-offset-2" : ""
                }`}
              >
                {mood.emoji}
              </span>
              <span
                className={`text-sm font-semibold ${
                  active ? "text-[#fc8019]" : "text-[#3d4152]"
                }`}
              >
                {mood.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
