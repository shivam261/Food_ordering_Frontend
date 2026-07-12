export type OrderStatus =
  | "placed"
  | "accepted"
  | "preparing"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface Restaurant {
  id: string;
  name: string;
  address_text: string;
  lat: string;
  lng: string;
  cuisine_tags: string[];
  delivery_radius_km: string;
  is_active: boolean;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  price: string;
  category: string;
  is_available: boolean;
  image_url: string | null;
}

export interface Address {
  id: string;
  label: string;
  address_text: string;
  lat: string;
  lng: string;
  is_default: boolean;
}

export interface Tracking {
  order_id: string;
  status: OrderStatus;
  placed_at: string;
  last_update_at: string;
  restaurant: { id: string; name: string; lat: string; lng: string };
  destination: { address_text: string; lat: string; lng: string };
  driver: {
    id: string;
    name: string;
    phone: string;
    vehicle_type: string;
    lat: string | null;
    lng: string | null;
    location_at: string | null;
  } | null;
  status_history: StatusHistoryEntry[];
  ws_url: string | null;
  poll_interval_seconds: number;
}

export interface OrderSummary {
  id: string;
  restaurant_id: string;
  driver_id: string | null;
  status: OrderStatus;
  total: string;
  placed_at: string;
}

export interface StatusHistoryEntry {
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_by_type: string;
  created_at: string;
}

export interface OrderDetail extends OrderSummary {
  user_id: string;
  delivery_address_text: string;
  subtotal: string;
  delivery_fee: string;
  items: {
    menu_item_id: string;
    name_snapshot: string;
    unit_price_snapshot: string;
    quantity: number;
  }[];
  status_history: StatusHistoryEntry[];
  payment: { method: string; status: string; amount: string } | null;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
}
