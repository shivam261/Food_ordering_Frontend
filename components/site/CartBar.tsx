"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, getRole, getToken, setToken } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { estimateDeliveryFee, haversineKm } from "@/lib/geo";
import type { Address } from "@/lib/types";

export function CartBar() {
  const cart = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <>
      <AnimatePresence>
        {cart.itemCount > 0 && !checkoutOpen && (
          <motion.button
            initial={{ y: 90 }}
            animate={{ y: 0 }}
            exit={{ y: 90 }}
            transition={{ type: "spring", damping: 24, stiffness: 320 }}
            onClick={() => setCheckoutOpen(true)}
            className="fixed bottom-4 left-1/2 z-40 flex w-[92%] max-w-lg -translate-x-1/2 items-center justify-between rounded-2xl bg-green-600 px-5 py-3.5 text-white shadow-2xl"
          >
            <span className="text-sm font-bold">
              {cart.itemCount} item{cart.itemCount > 1 ? "s" : ""} · ₹
              {cart.itemTotal.toFixed(2)}
              <span className="block text-[11px] font-medium text-green-100">
                from {cart.restaurant?.name}
              </span>
            </span>
            <span className="text-sm font-extrabold uppercase tracking-wide">
              View cart →
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkoutOpen && <CheckoutSheet onClose={() => setCheckoutOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

type AuthStage = "phone" | "code" | "done";

function CheckoutSheet({ onClose }: { onClose: () => void }) {
  const cart = useCart();
  const router = useRouter();

  const [authStage, setAuthStage] = useState<AuthStage>(
    getToken() && getRole() === "customer" ? "done" : "phone",
  );
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");

  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [addressId, setAddressId] = useState<string | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [newLabel, setNewLabel] = useState("Home");
  const [newText, setNewText] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authStage !== "done") return;
    api
      .myAddresses()
      .then((list) => {
        setAddresses(list);
        setAddressId(list.find((a) => a.is_default)?.id ?? list[0]?.id ?? null);
        if (list.length === 0) setAddingAddress(true);
      })
      .catch(() => setAddresses([]));
  }, [authStage]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const sendOtp = () =>
    run(async () => {
      await api.requestOtp(phone, "customer");
      setAuthStage("code");
    });

  const verifyOtp = () =>
    run(async () => {
      const tokens = await api.verifyOtp(phone, "customer", code);
      setToken(tokens.access_token, "customer");
      setAuthStage("done");
    });

  const saveAddress = () =>
    run(async () => {
      // Demo location: a point a few hundred meters off MG Road so it's
      // always inside the seeded restaurants' delivery radius.
      const jitter = () => (Math.random() - 0.5) * 0.008;
      const address = await api.addAddress({
        label: newLabel || "Home",
        address_text: newText || "MG Road area, Bangalore",
        lat: 12.9716 + jitter(),
        lng: 77.605 + jitter(),
      });
      setAddresses((list) => [...(list ?? []), address]);
      setAddressId(address.id);
      setAddingAddress(false);
    });

  const placeOrder = () =>
    run(async () => {
      if (!cart.restaurant || !addressId) return;
      const order = await api.placeOrder(
        {
          restaurant_id: cart.restaurant.id,
          address_id: addressId,
          items: cart.lines.map((l) => ({
            menu_item_id: l.menuItemId,
            quantity: l.quantity,
          })),
          payment_method: "cash_on_delivery",
        },
        crypto.randomUUID(),
      );
      window.localStorage.setItem("food.last_order", order.id);
      cart.clear();
      router.push(`/track/${order.id}`);
    });

  const selectedAddress = addresses?.find((a) => a.id === addressId) ?? null;
  const feeEstimate =
    cart.restaurant && selectedAddress
      ? estimateDeliveryFee(
          haversineKm(
            parseFloat(cart.restaurant.lat),
            parseFloat(cart.restaurant.lng),
            parseFloat(selectedAddress.lat),
            parseFloat(selectedAddress.lng),
          ),
        )
      : null;

  const inputClass =
    "w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm font-medium text-[#282c3f] outline-none focus:border-[#fc8019]";
  const sectionTitle = "text-xs font-extrabold uppercase tracking-widest text-[#93959f]";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 120, opacity: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 280 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-y-auto rounded-t-3xl bg-[#f4f5f7] shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between bg-white px-6 py-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#282c3f]">Checkout</h3>
            <p className="text-xs text-[#686b78]">
              from {cart.restaurant?.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-gray-100 px-3 py-1 text-sm font-bold text-[#3d4152] hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* 1. Account */}
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className={sectionTitle}>1 · Account</p>
            {authStage === "done" ? (
              <p className="mt-2 flex items-center gap-2 text-sm font-bold text-[#282c3f]">
                <span className="text-green-600">✓</span> Signed in
                {phone ? ` as ${phone}` : ""}
              </p>
            ) : authStage === "phone" ? (
              <div className="mt-3 flex gap-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 phone number"
                  className={inputClass}
                />
                <button
                  onClick={sendOtp}
                  disabled={busy || phone.length < 8}
                  className="shrink-0 rounded-xl bg-[#fc8019] px-5 text-sm font-extrabold text-white disabled:opacity-40"
                >
                  {busy ? "…" : "Send OTP"}
                </button>
              </div>
            ) : (
              <div className="mt-3">
                <div className="flex gap-2">
                  <input
                    inputMode="numeric"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="6-digit code"
                    autoFocus
                    className={`${inputClass} tracking-[0.3em]`}
                  />
                  <button
                    onClick={verifyOtp}
                    disabled={busy || code.length < 4}
                    className="shrink-0 rounded-xl bg-[#fc8019] px-5 text-sm font-extrabold text-white disabled:opacity-40"
                  >
                    {busy ? "…" : "Verify"}
                  </button>
                </div>
                <p className="mt-2 text-xs text-[#93959f]">
                  Dev mode: the code is printed in the backend logs.
                </p>
              </div>
            )}
          </div>

          {/* 2. Address */}
          {authStage === "done" && (
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className={sectionTitle}>2 · Delivery address</p>
              {addresses === null ? (
                <p className="mt-2 text-sm text-[#93959f]">Loading…</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {addresses.map((address) => (
                    <label
                      key={address.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 text-sm ${
                        addressId === address.id
                          ? "border-[#fc8019] bg-orange-50"
                          : "border-gray-200"
                      }`}
                    >
                      <input
                        type="radio"
                        checked={addressId === address.id}
                        onChange={() => setAddressId(address.id)}
                        className="mt-0.5 accent-[#fc8019]"
                      />
                      <span>
                        <span className="font-bold capitalize text-[#282c3f]">
                          {address.label}
                        </span>
                        <span className="block text-[#686b78]">
                          {address.address_text}
                        </span>
                      </span>
                    </label>
                  ))}
                  {addingAddress ? (
                    <div className="space-y-2 rounded-xl border-2 border-dashed border-gray-300 p-3">
                      <input
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        placeholder="Label (Home, Office…)"
                        className={inputClass}
                      />
                      <input
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                        placeholder="Full address"
                        className={inputClass}
                      />
                      <p className="text-xs text-[#93959f]">
                        📍 Location is set to a demo point near MG Road,
                        Bangalore (inside every restaurant&apos;s delivery
                        radius).
                      </p>
                      <button
                        onClick={saveAddress}
                        disabled={busy}
                        className="w-full rounded-xl bg-[#fc8019] py-2.5 text-sm font-extrabold text-white disabled:opacity-40"
                      >
                        {busy ? "Saving…" : "Save address"}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setAddingAddress(true)}
                      className="text-sm font-bold text-[#fc8019]"
                    >
                      + Add new address
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. Bill */}
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className={sectionTitle}>3 · Bill details</p>
            <div className="mt-3 space-y-1.5 text-sm text-[#3d4152]">
              {cart.lines.map((line) => (
                <div key={line.menuItemId} className="flex justify-between">
                  <span>
                    {line.name} × {line.quantity}
                  </span>
                  <span>
                    ₹{(parseFloat(line.price) * line.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-dashed border-gray-200 pt-2">
                <span>Item total</span>
                <span>₹{cart.itemTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery fee {feeEstimate === null ? "" : "(est.)"}</span>
                <span>
                  {feeEstimate === null
                    ? "select address"
                    : `₹${feeEstimate.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-extrabold text-[#282c3f]">
                <span>To pay (cash on delivery)</span>
                <span>
                  ₹
                  {(cart.itemTotal + (feeEstimate ?? 0)).toFixed(2)}
                  {feeEstimate === null ? "+" : ""}
                </span>
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="sticky bottom-0 bg-white p-4 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
          <button
            onClick={placeOrder}
            disabled={busy || authStage !== "done" || !addressId}
            className="w-full rounded-2xl bg-green-600 py-4 text-base font-extrabold uppercase tracking-wide text-white shadow-lg transition hover:bg-green-700 disabled:opacity-40"
          >
            {busy ? "Placing order…" : "Place order"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
