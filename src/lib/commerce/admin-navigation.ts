import type { QueryParams } from "./types";
import { orderStates } from "./ui";

export const adminSections = {
  orders: { label: "Pesanan", href: "/admin" },
  products: { label: "Produk", href: "/admin/products" },
  achievement: { label: "Pencapaian", href: "/admin/achievement" },
  testimonial: { label: "Testimoni", href: "/admin/testimonial" },
  article: { label: "Artikel", href: "/admin/article" },
  team: { label: "Tim admin", href: "/admin/team" },
  settings: { label: "Pengaturan toko", href: "/admin/settings" },
} as const;

export type AdminSection = keyof typeof adminSections;

export function isAdminSection(section: string): section is AdminSection {
  return Object.hasOwn(adminSections, section);
}

function isOrderState(state: string): state is keyof typeof orderStates {
  return Object.hasOwn(orderStates, state);
}

export function orderListFilters(query: QueryParams) {
  const number = typeof query.number === "string" && /^\d{1,12}$/.test(query.number) ? query.number : "";
  const state: keyof typeof orderStates | "" = number || query.state === "" ? "" :
    typeof query.state === "string" && isOrderState(query.state) ? query.state : "in_review";
  const page = Math.min(99999, Math.max(0, Number.parseInt(String(query.page ?? ""), 10) || 0));
  return { number, state, page };
}

export function orderListQuery({ number, state, page }: ReturnType<typeof orderListFilters>) {
  const params = new URLSearchParams();
  if (number) params.set("number", number);
  else if (state !== "in_review") params.set("state", state);
  if (page) params.set("page", String(page));
  return params.size ? "?" + params : "";
}
