"use client";

import { useState } from "react";
import { LandingFlow } from "@/components/order-flow/LandingFlow";
import { CartBar } from "./CartBar";
import { FoodCarousel } from "./FoodCarousel";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { MacbookScroll } from "./MacbookScroll";
import { RestaurantGrid } from "./RestaurantGrid";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    emoji: "👩‍🍳",
    title: "Restaurants cook",
    body: "Local kitchens list their menu, set their hours and a delivery radius that fits their neighborhood.",
  },
  {
    emoji: "🛵",
    title: "Drivers deliver",
    body: "The nearest available driver is matched the moment an order lands — no dispatch desk needed.",
  },
  {
    emoji: "📍",
    title: "You track it live",
    body: "Every order streams its status and the driver's position straight to your phone.",
  },
];

export function LandingClient() {
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState<string | null>(null);

  return (
    <main className="flex-1 bg-white">
      <Header />
      <Hero query={query} onQueryChange={setQuery} />
      <FoodCarousel selected={cuisine} onSelect={setCuisine} />
      <RestaurantGrid query={query} cuisine={cuisine} />
      <CartBar />

      <div className="mt-24">
        <MacbookScroll />
      </div>

      {/* How it works — the same OrderFlowDiagram the dashboard uses */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24">
        <Reveal>
          <h2 className="text-center text-3xl font-extrabold text-[#282c3f]">
            How it works
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-[#686b78]">
            Every order moves through the same journey — placed, cooked, picked
            up and delivered. Watch it flow:
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-10 rounded-3xl border border-gray-200 bg-gray-50 p-4">
            <LandingFlow />
          </div>
        </Reveal>
        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.12}>
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <span className="text-4xl">{step.emoji}</span>
                <h3 className="mt-3 text-lg font-bold text-[#282c3f]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#686b78]">
                  {step.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <footer className="bg-[#282c3f] py-10 text-center">
        <span className="text-xl font-extrabold text-white">🍜 Food</span>
        <p className="mt-2 text-sm text-gray-400">
          A demo delivery platform — FastAPI, Next.js, React Flow &
          Framer Motion.
        </p>
      </footer>
    </main>
  );
}
