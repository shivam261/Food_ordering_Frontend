"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { OrderFlowDiagram } from "@/components/order-flow/OrderFlowDiagram";
import { ORDER_STAGES } from "@/components/order-flow/stages";
import { api, getToken, setToken } from "@/lib/api";
import type { OrderDetail, Restaurant } from "@/lib/types";
import { useLiveOrders } from "@/lib/useLiveOrders";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function DashboardPage() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[] | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const { orders, countsByStage, error, loading } = useLiveOrders(restaurantId);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api
      .myRestaurants()
      .then((list) => {
        setRestaurants(list);
        setRestaurantId(list[0]?.id ?? null);
      })
      .catch((e) => {
        // 401: expired token; 403: signed in with a non-owner role.
        if (e?.status === 401 || e?.status === 403) router.replace("/login");
      });
  }, [router]);

  const stageOrders = selectedStage
    ? orders.filter((o) => o.status === selectedStage)
    : [];
  const stageDef = ORDER_STAGES.find((s) => s.id === selectedStage);

  async function openOrder(orderId: string) {
    setDetail(await api.orderDetail(orderId));
  }

  return (
    <main className="flex-1 bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold">Owner dashboard</h1>
            {restaurants && restaurants.length > 0 && (
              <select
                value={restaurantId ?? ""}
                onChange={(e) => {
                  setRestaurantId(e.target.value);
                  setSelectedStage(null);
                  setDetail(null);
                }}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              live · updates every 5s
            </span>
            <button
              onClick={() => {
                setToken(null);
                router.replace("/login");
              }}
              className="text-sm text-gray-500 hover:text-gray-800"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {restaurants && restaurants.length === 0 && (
          <p className="text-gray-500">
            No restaurants yet — create one via the API to see it here.
          </p>
        )}
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        {restaurantId && (
          <>
            <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-baseline justify-between px-2 pb-2">
                <h2 className="font-semibold">Order pipeline</h2>
                <span className="text-xs text-gray-400">
                  {loading ? "loading…" : `${orders.length} orders total`}
                </span>
              </div>
              <OrderFlowDiagram
                counts={countsByStage}
                selectedStage={selectedStage}
                onNodeClick={(stage) => {
                  setSelectedStage(stage === selectedStage ? null : stage);
                  setDetail(null);
                }}
                className="h-80 w-full"
              />
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="font-semibold">
                  {stageDef
                    ? `Orders in "${stageDef.label}" (${stageOrders.length})`
                    : "Click a stage to see its orders"}
                </h2>
                <ul className="mt-3 divide-y divide-gray-100">
                  {stageOrders.map((order) => (
                    <li key={order.id}>
                      <button
                        onClick={() => openOrder(order.id)}
                        className="flex w-full items-center justify-between py-2.5 text-left hover:bg-gray-50"
                      >
                        <span className="font-mono text-xs text-gray-500">
                          #{order.id.slice(0, 8)}
                        </span>
                        <span className="text-sm">₹{order.total}</span>
                        <span className="text-xs text-gray-400">
                          {formatTime(order.placed_at)}
                        </span>
                        <span className="text-xs text-gray-400">
                          {order.driver_id ? "driver assigned" : "no driver"}
                        </span>
                      </button>
                    </li>
                  ))}
                  {stageDef && stageOrders.length === 0 && (
                    <li className="py-2.5 text-sm text-gray-400">
                      Nothing in this stage right now.
                    </li>
                  )}
                </ul>
              </section>

              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                {detail ? (
                  <>
                    <h2 className="font-semibold">
                      Order #{detail.id.slice(0, 8)} —{" "}
                      <span className="capitalize">
                        {detail.status.replace(/_/g, " ")}
                      </span>
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {detail.delivery_address_text} · ₹{detail.total} (
                      {detail.payment?.method.replace(/_/g, " ")},{" "}
                      {detail.payment?.status})
                    </p>
                    <h3 className="mt-4 text-sm font-semibold text-gray-700">
                      Items
                    </h3>
                    <ul className="mt-1 text-sm text-gray-600">
                      {detail.items.map((item) => (
                        <li key={item.menu_item_id}>
                          {item.quantity} × {item.name_snapshot} — ₹
                          {item.unit_price_snapshot}
                        </li>
                      ))}
                    </ul>
                    <h3 className="mt-4 text-sm font-semibold text-gray-700">
                      Timeline
                    </h3>
                    <ol className="mt-1 space-y-1">
                      {detail.status_history.map((entry, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                          <span className="font-mono text-xs text-gray-400">
                            {formatTime(entry.created_at)}
                          </span>
                          <span className="capitalize">
                            {entry.to_status.replace(/_/g, " ")}
                          </span>
                          <span className="text-xs text-gray-400">
                            by {entry.changed_by_type}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <p className="text-sm text-gray-400">
                    Select an order to see its details and timeline.
                  </p>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
