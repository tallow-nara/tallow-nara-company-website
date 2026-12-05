import "server-only";
import type { OrderDetailRow, ShopDatabase } from "./database";
import type { CartItem, PaymentMethod, Quote } from "./types";
import { ShopError, rates } from "./shipping";
import { isTestVariant } from "./ui";

export function value<T>({ data, error }: { data: T; error: null | { message: string; code?: string } }): T {
  if (!error) return data;
  const known: Record<string, number> = {
    forbidden: 403, already_admin: 409, invitation_pending: 409, admin_invitation_unavailable: 403,
    quote_changed: 409, stock_unavailable: 409, payment_unavailable: 409,
    proof_closed: 409, state_changed: 409, not_found: 404,
  };
  if (Object.hasOwn(known, error.message)) throw new ShopError(error.message, known[error.message]);
  if (error.code === "23505") throw new ShopError("duplicate", 409);
  if (error.code === "23514") throw new ShopError("constraint", 409);
  throw error;
}

export async function shopSettings(db: ShopDatabase) {
  const settings = value(await db.from("shop_settings").select("details").single());
  if (!settings) throw new Error("Missing shop settings");
  return settings.details;
}

export async function getQuote(db: ShopDatabase, items: CartItem[], destination: number | null): Promise<Quote> {
  const variants = value(await db.from("catalog_variants")
    .select("id,label,label_en,stock,reserved,price,weight_grams,catalog_products!inner(published)")
    .eq("active", true).eq("catalog_products.published", true).in("id", items.map(({ id }) => id)));
  const byId = new Map(variants?.map((variant) => [variant.id, variant]));
  let subtotal = 0;
  let weight = 0;
  for (const { id, quantity } of items) {
    const variant = byId.get(id);
    if (!variant || isTestVariant(variant) || quantity > variant.stock - variant.reserved) throw new ShopError("stock_unavailable", 409);
    subtotal += quantity * variant.price;
    weight += quantity * variant.weight_grams;
  }
  if (subtotal > 2000000000 || weight > 100000) throw new ShopError("cart_limit", 409);
  const settings = await shopSettings(db);
  const methods: PaymentMethod[] = [];
  if (settings.qris_image && settings.qris_merchant) methods.push("qris");
  if (settings.bank_name && settings.bank_number && settings.bank_holder) methods.push("transfer");
  if (destination === null) {
    const address = settings.pickup_address?.trim();
    if (!address) throw new ShopError("pickup_unavailable", 409);
    return { subtotal, weight, methods, origin: null, pickup_address: address,
      options: [{ id: "pickup", courier: "pickup", service: "", cost: 0, etd: "" }] };
  }
  if (!settings.origin_id) throw new ShopError("shipping_unavailable", 503);
  return { subtotal, weight, methods, options: await rates(settings, destination, weight), origin: settings.origin_id };
}

export async function readOrder(db: ShopDatabase, orderId: string) {
  const response = await db.from("shop_orders").select("*, order_proofs!order_proofs_order_id_fkey(*), order_events(*)").eq("id", orderId).maybeSingle();
  if (!response.data) return { ...response, data: null };
  const order = response.data;
  const expired = ["awaiting_payment", "proof_requested"].includes(order.state) && Date.parse(order.expires_at) <= Date.now();
  const data: OrderDetailRow = { ...order, display_state: expired ? "expired" : order.state };
  return { ...response, data };
}

export function proofBucket(db: ShopDatabase) {
  return db.storage.from("payment-proofs");
}
