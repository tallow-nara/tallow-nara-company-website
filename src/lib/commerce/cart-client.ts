"use client";

import { useSyncExternalStore } from "react";
import type { CartItem, CatalogProduct, CatalogVariant } from "./types";

const key = "tallownara-cart";
const changeEvent = "tallownara-cart-change";

// Keep the cart usable within the page when the browser blocks storage.
let memoryCart: string | null = null;
function snapshot() {
  if (memoryCart !== null) return memoryCart;
  try { return localStorage.getItem(key) || "[]"; }
  catch { return "[]"; }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}

function parse(raw: string): CartItem[] {
  try {
    const entries: unknown = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    return entries.filter((entry): entry is CartItem =>
      !!entry && typeof entry.id === "string" && Number.isInteger(entry.quantity) && entry.quantity > 0 && entry.quantity <= 30);
  } catch {
    return [];
  }
}

export function useCart() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return { ready: raw !== null, items: parse(raw ?? "[]") };
}

export function readCart() {
  return parse(snapshot());
}

export function saveCart(entries: CartItem[]) {
  const raw = JSON.stringify(entries);
  try { localStorage.setItem(key, raw); memoryCart = null; }
  catch { memoryCart = raw; }
  window.dispatchEvent(new Event(changeEvent));
}

export function addToCart(variant: CatalogVariant, quantity: number) {
  const cart = readCart();
  const previous = cart.find((item) => item.id === variant.id);
  const next = (previous?.quantity ?? 0) + quantity;
  if (!Number.isInteger(quantity) || quantity < 1 || next > Math.min(30, variant.available) || (!previous && cart.length >= 30)) return false;
  saveCart(previous
    ? cart.map((item) => item.id === variant.id ? { ...item, quantity: next } : item)
    : [...cart, { id: variant.id, quantity }]);
  return true;
}

export function cartRows(catalog: CatalogProduct[], items: CartItem[]) {
  const variants = new Map(catalog.flatMap((product) =>
    product.variants.map((variant) => [variant.id, { ...variant, product }] as const)));
  return items.map((item) => ({ ...item, variant: variants.get(item.id) }));
}

export type CartRow = ReturnType<typeof cartRows>[number];
