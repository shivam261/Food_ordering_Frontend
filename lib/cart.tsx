"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CartRestaurant {
  id: string;
  name: string;
  lat: string;
  lng: string;
}

export interface CartLine {
  menuItemId: string;
  name: string;
  price: string;
  quantity: number;
}

interface CartState {
  restaurant: CartRestaurant | null;
  lines: CartLine[];
}

interface CartApi extends CartState {
  itemCount: number;
  itemTotal: number;
  quantityOf: (menuItemId: string) => number;
  /** Returns false when the item belongs to a different restaurant than the
   * current cart — caller should ask before calling replaceWith. */
  add: (
    restaurant: CartRestaurant,
    item: { id: string; name: string; price: string },
  ) => boolean;
  replaceWith: (
    restaurant: CartRestaurant,
    item: { id: string; name: string; price: string },
  ) => void;
  remove: (menuItemId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartApi | null>(null);
const STORAGE_KEY = "food.cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>({
    restaurant: null,
    lines: [],
  });

  useEffect(() => {
    // Deferred so hydration completes with the empty-cart markup first.
    const load = setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) setState(JSON.parse(saved));
      } catch {
        /* corrupted cart -> start fresh */
      }
    }, 0);
    return () => clearTimeout(load);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<CartApi>(() => {
    const itemCount = state.lines.reduce((n, l) => n + l.quantity, 0);
    const itemTotal = state.lines.reduce(
      (sum, l) => sum + parseFloat(l.price) * l.quantity,
      0,
    );

    const bump = (
      restaurant: CartRestaurant,
      item: { id: string; name: string; price: string },
      lines: CartLine[],
    ): CartState => {
      const existing = lines.find((l) => l.menuItemId === item.id);
      const next = existing
        ? lines.map((l) =>
            l.menuItemId === item.id ? { ...l, quantity: l.quantity + 1 } : l,
          )
        : [
            ...lines,
            {
              menuItemId: item.id,
              name: item.name,
              price: item.price,
              quantity: 1,
            },
          ];
      return { restaurant, lines: next };
    };

    return {
      ...state,
      itemCount,
      itemTotal,
      quantityOf: (id) =>
        state.lines.find((l) => l.menuItemId === id)?.quantity ?? 0,
      add: (restaurant, item) => {
        // Swiggy rule: one restaurant per cart.
        if (state.restaurant && state.restaurant.id !== restaurant.id) {
          return false;
        }
        setState((s) => bump(restaurant, item, s.lines));
        return true;
      },
      replaceWith: (restaurant, item) =>
        setState(() => bump(restaurant, item, [])),
      remove: (id) =>
        setState((s) => {
          const lines = s.lines
            .map((l) =>
              l.menuItemId === id ? { ...l, quantity: l.quantity - 1 } : l,
            )
            .filter((l) => l.quantity > 0);
          return {
            restaurant: lines.length > 0 ? s.restaurant : null,
            lines,
          };
        }),
      clear: () => setState({ restaurant: null, lines: [] }),
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside CartProvider");
  return cart;
}
