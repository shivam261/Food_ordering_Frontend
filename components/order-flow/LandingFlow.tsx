"use client";

import { useEffect, useState } from "react";
import { OrderFlowDiagram } from "./OrderFlowDiagram";

const CYCLE = [
  "placed",
  "accepted",
  "preparing",
  "picked_up",
  "out_for_delivery",
  "delivered",
];

/** Marketing rendition: sample data only, no backend — the highlight just
 * walks the lifecycle so visitors see how an order moves. */
export function LandingFlow() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setStep((s) => (s + 1) % CYCLE.length),
      1800,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <OrderFlowDiagram
      variant="marketing"
      currentStage={CYCLE[step]}
      className="h-80 w-full"
    />
  );
}
