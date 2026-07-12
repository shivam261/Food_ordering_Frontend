"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { OrderStatus, OrderSummary } from "./types";

const POLL_MS = 5000;

/**
 * Live view of a restaurant's orders.
 *
 * Transport: when the API Gateway WebSocket stack is deployed, this hook
 * subscribes to `restaurant#<id>` per docs/realtime-tracking.md and uses
 * polling only as fallback. Until then, polling *is* the live channel —
 * consumers can't tell the difference, which is the point.
 */
export function useLiveOrders(restaurantId: string | null) {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!restaurantId) return;
    try {
      setOrders(await api.restaurantOrders(restaurantId));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    if (!restaurantId) return;
    const kickoff = setTimeout(refresh, 0);
    const interval = setInterval(refresh, POLL_MS);
    return () => {
      clearTimeout(kickoff);
      clearInterval(interval);
    };
  }, [restaurantId, refresh]);

  const countsByStage = orders.reduce<Partial<Record<OrderStatus, number>>>(
    (acc, order) => {
      acc[order.status] = (acc[order.status] ?? 0) + 1;
      return acc;
    },
    {},
  );

  return { orders, countsByStage, error, loading, refresh };
}
