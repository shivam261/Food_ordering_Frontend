import type { Restaurant } from "@/lib/types";

/** Emoji + gradient art per cuisine — stands in for food photography. */
export const CUISINE_ART: Record<string, { emoji: string; gradient: string }> = {
  biryani: { emoji: "🍛", gradient: "from-amber-400 to-orange-600" },
  "north-indian": { emoji: "🍛", gradient: "from-amber-400 to-orange-600" },
  pizza: { emoji: "🍕", gradient: "from-red-400 to-rose-600" },
  italian: { emoji: "🍝", gradient: "from-red-400 to-rose-600" },
  burgers: { emoji: "🍔", gradient: "from-yellow-400 to-amber-600" },
  american: { emoji: "🍔", gradient: "from-yellow-400 to-amber-600" },
  sushi: { emoji: "🍣", gradient: "from-teal-400 to-cyan-600" },
  japanese: { emoji: "🍣", gradient: "from-teal-400 to-cyan-600" },
  "street-food": { emoji: "🥟", gradient: "from-lime-400 to-green-600" },
  chaat: { emoji: "🥟", gradient: "from-lime-400 to-green-600" },
  desserts: { emoji: "🍰", gradient: "from-pink-400 to-fuchsia-600" },
  bakery: { emoji: "🧁", gradient: "from-pink-400 to-fuchsia-600" },
  chinese: { emoji: "🍜", gradient: "from-orange-400 to-red-600" },
  noodles: { emoji: "🍜", gradient: "from-orange-400 to-red-600" },
  "south-indian": { emoji: "🥞", gradient: "from-emerald-400 to-teal-600" },
  vegetarian: { emoji: "🥗", gradient: "from-emerald-400 to-teal-600" },
};

export const DEFAULT_ART = {
  emoji: "🍽️",
  gradient: "from-slate-400 to-slate-600",
};

export function artFor(restaurant: Restaurant) {
  for (const tag of restaurant.cuisine_tags) {
    const art = CUISINE_ART[tag];
    if (art) return art;
  }
  return DEFAULT_ART;
}

/** Deterministic demo rating (3.9–4.8) and ETA — real data has neither yet. */
export function ratingFor(id: string): string {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return (3.9 + (hash % 10) / 11).toFixed(1);
}

export function etaFor(restaurant: Restaurant): string {
  const base = 15 + Math.round(parseFloat(restaurant.delivery_radius_km) * 3);
  return `${base}-${base + 10} mins`;
}

/** "What's on your mind?" carousel entries. */
export const FOOD_MOODS = [
  { label: "Biryani", cuisine: "biryani", emoji: "🍛", bg: "bg-amber-100" },
  { label: "Pizza", cuisine: "pizza", emoji: "🍕", bg: "bg-rose-100" },
  { label: "Burgers", cuisine: "burgers", emoji: "🍔", bg: "bg-yellow-100" },
  { label: "Dosa", cuisine: "south-indian", emoji: "🥞", bg: "bg-emerald-100" },
  { label: "Sushi", cuisine: "sushi", emoji: "🍣", bg: "bg-cyan-100" },
  { label: "Chaat", cuisine: "chaat", emoji: "🥟", bg: "bg-lime-100" },
  { label: "Noodles", cuisine: "noodles", emoji: "🍜", bg: "bg-orange-100" },
  { label: "Desserts", cuisine: "desserts", emoji: "🍰", bg: "bg-pink-100" },
];
