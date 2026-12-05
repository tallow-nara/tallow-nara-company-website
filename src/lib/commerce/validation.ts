import { z } from "zod";

export const uuid = z.uuid();
export const locale = z.enum(["id", "en"]);
export const method = z.enum(["qris", "transfer"]);
export const text = (max: number) => z.string().trim().min(1).max(max);
export const slug = z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const id = z.string().min(1).max(50).regex(/^[a-z0-9-]+$/);
export const phone = z.string().trim().transform((value) => {
  const number = value.replace(/[\s()-]/g, "");
  if (number.startsWith("0")) return "+62" + number.slice(1);
  return number.startsWith("+") ? number : "+" + number;
}).pipe(z.string().regex(/^\+[1-9]\d{8,14}$/));
export const items = z.array(z.object({ id: uuid, quantity: z.number().int().min(1).max(30) }))
  .min(1).max(30).refine((list) => new Set(list.map((item) => item.id)).size === list.length);
export const destination = z.object({ id: z.number().int().positive(), label: text(350), postal_code: z.string().max(12) });
export const quote = z.object({ items, destination: destination.shape.id.nullable() });
const shippingRate = z.object({
  id: z.string(),
  courier: z.string(),
  service: z.string(),
  cost: z.number().int().nonnegative(),
  etd: z.string(),
});
export const quoteResponse = z.object({
  subtotal: z.number().int().positive(),
  weight: z.number().int().positive(),
  methods: z.array(method),
  options: z.array(shippingRate),
  origin: z.number().int().positive().nullable(),
  pickup_address: text(500).optional(),
});
export const pendingCheckout = z.object({ key: z.string(), id: uuid });
export const deliveryRecipient = z.object({ name: text(100), phone, address: text(500), note: z.string().trim().max(250) });
export const pickupRecipient = deliveryRecipient.extend({ address: z.literal("").default("") });
const orderBase = z.object({
  items, locale, method, request_id: uuid, rate_id: text(120),
  subtotal: z.number().int().positive(), shipping_cost: z.number().int().nonnegative(),
});
export const order = z.union([
  orderBase.extend({ destination, recipient: deliveryRecipient }),
  orderBase.extend({ destination: z.null(), recipient: pickupRecipient, rate_id: z.literal("pickup"), shipping_cost: z.literal(0), pickup_address: text(500) }),
]);

export const accountName = text(100);
export const savedShipping = z.object({ destination, recipient: deliveryRecipient });
export const proofMime = z.enum(["image/jpeg", "image/png", "application/pdf"]);
export const mediaMime = z.enum(["image/jpeg", "image/png", "image/webp"]);

export function inspectFile(bytes: Buffer, type: string) {
  if (type === "image/jpeg") return bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  return type === "application/pdf" && bytes.toString("ascii", 0, 5) === "%PDF-";
}
