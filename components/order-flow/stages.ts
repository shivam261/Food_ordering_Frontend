export interface StageDef {
  id: string;
  label: string;
  description?: string;
  /** grid coordinates the diagram converts to pixels */
  column: number;
  row: number;
  accent: string; // hex accent color for the node
}

export interface FlowEdgeDef {
  from: string;
  to: string;
  kind: "main" | "cancel";
}

/** The canonical order lifecycle — single source for dashboard + landing. */
export const ORDER_STAGES: StageDef[] = [
  {
    id: "placed",
    label: "Placed",
    description: "Customer confirms the cart",
    column: 0,
    row: 0,
    accent: "#6366f1",
  },
  {
    id: "accepted",
    label: "Accepted",
    description: "Restaurant takes the order",
    column: 1,
    row: 0,
    accent: "#0ea5e9",
  },
  {
    id: "preparing",
    label: "Preparing",
    description: "The kitchen gets cooking",
    column: 2,
    row: 0,
    accent: "#f59e0b",
  },
  {
    id: "picked_up",
    label: "Picked up",
    description: "Driver collects the order",
    column: 3,
    row: 0,
    accent: "#8b5cf6",
  },
  {
    id: "out_for_delivery",
    label: "Out for delivery",
    description: "Live-tracked to the door",
    column: 4,
    row: 0,
    accent: "#06b6d4",
  },
  {
    id: "delivered",
    label: "Delivered",
    description: "Enjoy!",
    column: 5,
    row: 0,
    accent: "#10b981",
  },
  {
    id: "cancelled",
    label: "Cancelled",
    description: "Called off before pickup",
    column: 1.5,
    row: 1,
    accent: "#ef4444",
  },
];

export const ORDER_EDGES: FlowEdgeDef[] = [
  { from: "placed", to: "accepted", kind: "main" },
  { from: "accepted", to: "preparing", kind: "main" },
  { from: "preparing", to: "picked_up", kind: "main" },
  { from: "picked_up", to: "out_for_delivery", kind: "main" },
  { from: "out_for_delivery", to: "delivered", kind: "main" },
  { from: "placed", to: "cancelled", kind: "cancel" },
  { from: "accepted", to: "cancelled", kind: "cancel" },
  { from: "preparing", to: "cancelled", kind: "cancel" },
];
