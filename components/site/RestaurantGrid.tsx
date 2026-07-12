"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useCart, type CartRestaurant } from "@/lib/cart";
import type { MenuItem, Restaurant } from "@/lib/types";
import { artFor, etaFor, ratingFor } from "./theme";

export function RestaurantGrid({
  query,
  cuisine,
}: {
  query: string;
  cuisine: string | null;
}) {
  const cart = useCart();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [open, setOpen] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [pendingReplace, setPendingReplace] = useState<{
    restaurant: CartRestaurant;
    item: { id: string; name: string; price: string };
  } | null>(null);

  useEffect(() => {
    api.restaurants().then(setRestaurants).catch(() => setRestaurants([]));
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = restaurants.filter((r) => {
    if (cuisine && !r.cuisine_tags.includes(cuisine)) return false;
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.cuisine_tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  async function openMenu(restaurant: Restaurant) {
    setOpen(restaurant);
    setMenu(null);
    setMenu(await api.menu(restaurant.id));
  }

  function addToCart(restaurant: Restaurant, item: MenuItem) {
    const cartRestaurant: CartRestaurant = {
      id: restaurant.id,
      name: restaurant.name,
      lat: restaurant.lat,
      lng: restaurant.lng,
    };
    const line = { id: item.id, name: item.name, price: item.price };
    if (!cart.add(cartRestaurant, line)) {
      setPendingReplace({ restaurant: cartRestaurant, item: line });
    }
  }

  return (
    <section id="restaurants" className="mx-auto max-w-6xl px-6 pt-14">
      <h2 className="text-2xl font-extrabold text-[#282c3f]">
        {cuisine || q
          ? `${filtered.length} places for you`
          : "Top restaurants near you"}
      </h2>

      <div className="mt-6 grid gap-7 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((restaurant, i) => {
          const art = artFor(restaurant);
          return (
            <motion.button
              key={restaurant.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 4) * 0.07, duration: 0.45 }}
              whileHover={{ scale: 0.97 }}
              onClick={() => openMenu(restaurant)}
              className="group text-left"
            >
              <div
                className={`relative flex h-44 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${art.gradient} shadow-sm`}
              >
                <span className="text-7xl drop-shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                  {art.emoji}
                </span>
                <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-8 text-lg font-extrabold uppercase tracking-wide text-white">
                  60% OFF up to ₹120
                </span>
              </div>
              <div className="mt-2.5 px-1">
                <h3 className="text-lg font-bold text-[#282c3f]">
                  {restaurant.name}
                </h3>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-[#3d4152]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-[10px] text-white">
                    ★
                  </span>
                  {ratingFor(restaurant.id)} · {etaFor(restaurant)}
                </p>
                <p className="truncate text-sm capitalize text-[#686b78]">
                  {restaurant.cuisine_tags.join(", ").replace(/-/g, " ")}
                </p>
                <p className="truncate text-sm text-[#93959f]">
                  {restaurant.address_text.split(",")[0]}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
      {filtered.length === 0 && restaurants.length > 0 && (
        <p className="mt-6 pb-24 text-[#686b78]">
          Nothing matches that craving — try another search.
        </p>
      )}

      {/* Menu modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 pb-24 shadow-2xl sm:rounded-3xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-extrabold text-[#282c3f]">
                    {open.name}
                  </h3>
                  <p className="text-sm text-[#686b78]">
                    {open.address_text} · ★ {ratingFor(open.id)} ·{" "}
                    {etaFor(open)}
                  </p>
                </div>
                <button
                  onClick={() => setOpen(null)}
                  className="rounded-full bg-gray-100 px-3 py-1 text-sm font-bold text-[#3d4152] hover:bg-gray-200"
                >
                  ✕
                </button>
              </div>
              <div className="mt-5 border-t border-dashed border-gray-200">
                {menu === null && (
                  <p className="py-6 text-sm text-[#93959f]">Loading menu…</p>
                )}
                {menu?.map((item) => {
                  const quantity = cart.quantityOf(item.id);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 border-b border-gray-100 py-4"
                    >
                      <div>
                        <span className="mb-1 block h-3.5 w-3.5 rounded-sm border-2 border-green-600 p-px">
                          <span className="block h-full w-full rounded-full bg-green-600" />
                        </span>
                        <p className="font-bold text-[#282c3f]">{item.name}</p>
                        <p className="text-sm text-[#686b78]">₹{item.price}</p>
                        {item.description && (
                          <p className="mt-0.5 text-xs text-[#93959f]">
                            {item.description}
                          </p>
                        )}
                      </div>
                      {quantity === 0 ? (
                        <button
                          onClick={() => addToCart(open, item)}
                          className="rounded-lg border border-gray-200 bg-white px-6 py-1.5 text-sm font-extrabold uppercase text-green-600 shadow-sm transition hover:shadow-md"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-1.5 shadow-sm">
                          <button
                            onClick={() => cart.remove(item.id)}
                            className="text-lg font-extrabold text-green-600"
                          >
                            −
                          </button>
                          <span className="w-4 text-center text-sm font-extrabold text-green-600">
                            {quantity}
                          </span>
                          <button
                            onClick={() => addToCart(open, item)}
                            className="text-lg font-extrabold text-green-600"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                {menu?.length === 0 && (
                  <p className="py-6 text-sm text-[#93959f]">
                    Menu coming soon.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Swiggy's "one restaurant per cart" replace dialog */}
      <AnimatePresence>
        {pendingReplace && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-6"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            >
              <h4 className="text-lg font-extrabold text-[#282c3f]">
                Items already in cart
              </h4>
              <p className="mt-1.5 text-sm text-[#686b78]">
                Your cart contains items from {cart.restaurant?.name}. Do you
                want to discard them and start fresh from{" "}
                {pendingReplace.restaurant.name}?
              </p>
              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setPendingReplace(null)}
                  className="flex-1 rounded-xl border-2 border-green-600 py-2.5 text-sm font-extrabold uppercase text-green-600"
                >
                  No
                </button>
                <button
                  onClick={() => {
                    cart.replaceWith(
                      pendingReplace.restaurant,
                      pendingReplace.item,
                    );
                    setPendingReplace(null);
                  }}
                  className="flex-1 rounded-xl bg-green-600 py-2.5 text-sm font-extrabold uppercase text-white"
                >
                  Replace
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
