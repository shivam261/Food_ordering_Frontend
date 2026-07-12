"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { OrderFlowDiagram } from "@/components/order-flow/OrderFlowDiagram";

/**
 * MacBook scroll effect: as the section scrolls through the viewport the
 * laptop lid tilts open, lifts and scales up — with the real dashboard
 * pipeline (live OrderFlowDiagram) rendered on the screen.
 */
export function MacbookScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [42, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.82, 1]);
  const screenOpacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.4, 0.8, 1]);
  const glow = useTransform(
    scrollYProgress,
    [0, 1],
    ["0 10px 30px rgba(252,128,25,0)", "0 30px 80px rgba(252,128,25,0.35)"],
  );

  return (
    <section className="bg-[#282c3f] py-24" ref={ref}>
      <div className="mx-auto max-w-5xl px-6 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-[#fc8019]">
          For restaurant partners
        </p>
        <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
          Run your kitchen from one screen
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-400">
          Every order flows across the board in real time — accept, prepare and
          hand over to drivers without touching a phone.
        </p>

        <div style={{ perspective: "1200px" }} className="mt-14">
          <motion.div
            style={{ rotateX, scale, transformOrigin: "center bottom" }}
            className="mx-auto max-w-3xl"
          >
            {/* Screen */}
            <motion.div
              style={{ boxShadow: glow }}
              className="rounded-t-2xl border-[6px] border-[#0f1117] bg-[#0f1117] pb-2"
            >
              <div className="mx-auto mb-1 h-4 w-24 rounded-b-xl bg-[#0f1117]" />
              <motion.div
                style={{ opacity: screenOpacity }}
                className="overflow-hidden rounded-lg bg-white"
              >
                {/* Mini dashboard chrome */}
                <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                  <span className="ml-3 text-xs font-semibold text-gray-500">
                    Owner dashboard — Order pipeline
                  </span>
                  <span className="ml-auto flex items-center gap-1 text-[10px] font-semibold text-gray-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    live
                  </span>
                </div>
                <OrderFlowDiagram
                  counts={{
                    placed: 2,
                    preparing: 3,
                    out_for_delivery: 1,
                    delivered: 12,
                  }}
                  className="h-56 w-full"
                />
              </motion.div>
            </motion.div>
            {/* Base / keyboard deck */}
            <div className="relative mx-auto h-4 rounded-b-xl bg-gradient-to-b from-[#3a3f52] to-[#23263a]">
              <div className="absolute left-1/2 top-0 h-1.5 w-24 -translate-x-1/2 rounded-b-lg bg-[#181b28]" />
            </div>
            <div className="mx-auto h-1 w-40 rounded-b-full bg-[#181b28]" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
