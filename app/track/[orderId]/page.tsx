"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { OrderFlowDiagram } from "@/components/order-flow/OrderFlowDiagram";
import { Header } from "@/components/site/Header";
import { api } from "@/lib/api";
import type { Tracking } from "@/lib/types";

const STATUS_HEADLINE: Record<string, string> = {
  placed: "Order placed — waiting for the restaurant 🍳",
  accepted: "Restaurant accepted your order ✅",
  preparing: "Your food is being prepared 👨‍🍳",
  picked_up: "Driver picked up your order 🛵",
  out_for_delivery: "Out for delivery — almost there! 📍",
  delivered: "Delivered. Enjoy your meal! 🎉",
  cancelled: "This order was cancelled ❌",
};

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TrackPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  const [tracking, setTracking] = useState<Tracking | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const load = () =>
      api
        .tracking(orderId)
        .then((t) => {
          setTracking(t);
          setError(null);
          // Terminal states don't change any more — stop polling.
          if (
            (t.status === "delivered" || t.status === "cancelled") &&
            timer
          ) {
            clearInterval(timer);
          }
        })
        .catch((e) =>
          setError(e instanceof Error ? e.message : "Could not load order"),
        );
    const kickoff = setTimeout(load, 0);
    timer = setInterval(load, 5000);
    return () => {
      clearTimeout(kickoff);
      if (timer) clearInterval(timer);
    };
  }, [orderId]);

  const done =
    tracking?.status === "delivered" || tracking?.status === "cancelled";

  return (
    <main className="flex-1 bg-[#f4f5f7]">
      <Header />
      <div className="mx-auto max-w-3xl px-6 py-8">
        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error} — are you signed in as the customer who placed this order?
          </p>
        )}
        {!tracking && !error && (
          <p className="text-sm text-[#93959f]">Loading your order…</p>
        )}

        {tracking && (
          <>
            {/* Status card */}
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#93959f]">
                    Order #{tracking.order_id.slice(0, 8)}
                  </p>
                  <h1 className="mt-1 text-xl font-extrabold text-[#282c3f]">
                    {STATUS_HEADLINE[tracking.status] ?? tracking.status}
                  </h1>
                  <p className="mt-1 text-sm text-[#686b78]">
                    {tracking.restaurant.name} →{" "}
                    {tracking.destination.address_text}
                  </p>
                </div>
                {!done && (
                  <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-green-600" />
                    LIVE
                  </span>
                )}
              </div>
              <OrderFlowDiagram
                currentStage={tracking.status}
                className="mt-4 h-64 w-full"
              />
            </div>

            {/* Driver card */}
            <div className="mt-5 rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-[#93959f]">
                Your delivery partner
              </p>
              {tracking.driver ? (
                <div className="mt-3 flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-3xl">
                    🛵
                  </span>
                  <div className="flex-1">
                    <p className="font-extrabold text-[#282c3f]">
                      {tracking.driver.name}
                    </p>
                    <p className="text-sm capitalize text-[#686b78]">
                      {tracking.driver.vehicle_type} · {tracking.driver.phone}
                    </p>
                    {tracking.driver.lat && (
                      <p className="mt-0.5 text-xs text-[#93959f]">
                        📍 at ({tracking.driver.lat}, {tracking.driver.lng})
                        {tracking.driver.location_at
                          ? ` · updated ${timeOf(tracking.driver.location_at)}`
                          : ""}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#686b78]">
                  Matching you with the nearest driver…
                </p>
              )}
            </div>

            {/* Timeline */}
            <div className="mt-5 rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-[#93959f]">
                Order timeline
              </p>
              <ol className="mt-4 space-y-3">
                {tracking.status_history.map((entry, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-xs text-green-700">
                      ✓
                    </span>
                    <span className="font-bold capitalize text-[#282c3f]">
                      {entry.to_status.replace(/_/g, " ")}
                    </span>
                    <span className="ml-auto font-mono text-xs text-[#93959f]">
                      {timeOf(entry.created_at)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 text-center">
              <Link href="/" className="text-sm font-bold text-[#fc8019]">
                ← Order something else
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
