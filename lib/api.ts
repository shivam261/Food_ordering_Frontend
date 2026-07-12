import type {
  Address,
  MenuItem,
  OrderDetail,
  OrderSummary,
  Restaurant,
  TokenPair,
  Tracking,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const TOKEN_KEY = "food.access_token";
const ROLE_KEY = "food.role";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getRole(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ROLE_KEY);
}

export function setToken(token: string | null, role?: string) {
  if (token === null) {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(ROLE_KEY);
  } else {
    window.localStorage.setItem(TOKEN_KEY, token);
    if (role) window.localStorage.setItem(ROLE_KEY, role);
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!response.ok) {
    let detail = response.statusText;
    try {
      detail = (await response.json()).detail ?? detail;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(response.status, detail);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export const api = {
  requestOtp: (phone: string, role: string) =>
    request<{ expires_in_seconds: number }>("/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ phone, role }),
    }),

  verifyOtp: (phone: string, role: string, code: string) =>
    request<TokenPair>("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ phone, role, code }),
    }),

  myRestaurants: () => request<Restaurant[]>("/restaurants/mine"),

  restaurantOrders: (restaurantId: string) =>
    request<OrderSummary[]>(`/restaurants/${restaurantId}/orders`),

  orderDetail: (orderId: string) => request<OrderDetail>(`/orders/${orderId}`),

  // --- Customer flow --------------------------------------------------

  restaurants: () => request<Restaurant[]>("/restaurants"),

  menu: (restaurantId: string) =>
    request<MenuItem[]>(`/restaurants/${restaurantId}/menu-items`),

  myAddresses: () => request<Address[]>("/users/me/addresses"),

  addAddress: (address: {
    label: string;
    address_text: string;
    lat: number;
    lng: number;
    is_default?: boolean;
  }) =>
    request<Address>("/users/me/addresses", {
      method: "POST",
      body: JSON.stringify(address),
    }),

  placeOrder: (
    order: {
      restaurant_id: string;
      address_id: string;
      items: { menu_item_id: string; quantity: number }[];
      payment_method: string;
    },
    idempotencyKey: string,
  ) =>
    request<OrderDetail>("/orders", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(order),
    }),

  tracking: (orderId: string) =>
    request<Tracking>(`/orders/${orderId}/tracking`),
};
