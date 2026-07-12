"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

export function Header() {
  const { scrollY } = useScroll();
  // Hydration-safe localStorage read: null on the server, real value on the client.
  const lastOrder = useSyncExternalStore(
    noopSubscribe,
    () => window.localStorage.getItem("food.last_order"),
    () => null,
  );
  const shadow = useTransform(
    scrollY,
    [0, 80],
    ["0 0 0 rgba(0,0,0,0)", "0 4px 18px rgba(40,44,63,0.12)"],
  );

  return (
    <motion.header
      style={{ boxShadow: shadow }}
      className="sticky top-0 z-40 bg-white"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fc8019] text-xl">
            🍜
          </span>
          <span className="text-xl font-extrabold tracking-tight text-[#282c3f]">
            Food
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-semibold text-[#3d4152]">
          {lastOrder && (
            <Link
              href={`/track/${lastOrder}`}
              className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 hover:bg-green-100"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-600" />
              Track order
            </Link>
          )}
          <a href="#restaurants" className="hidden hover:text-[#fc8019] sm:block">
            Restaurants
          </a>
          <a href="#how-it-works" className="hidden hover:text-[#fc8019] sm:block">
            How it works
          </a>
          <Link href="/dashboard" className="hidden hover:text-[#fc8019] sm:block">
            Dashboard
          </Link>
          <Link
            href="/login"
            className="rounded-xl bg-[#fc8019] px-5 py-2.5 font-bold text-white shadow-sm transition hover:bg-[#e8730f] hover:shadow-md"
          >
            Owner sign in
          </Link>
        </nav>
      </div>
    </motion.header>
  );
}
