import "server-only";
import { courierCodes } from "./ui.ts";
import { z } from "zod";
import type { Destination, ShippingRate, ShopSettings } from "./types";

const providerResponse = z.object({
  meta: z.object({ code: z.union([z.string(), z.number()]).optional(), message: z.string().optional() }).optional(),
  data: z.array(z.unknown()).nullish(),
});
const providerDestination = z.object({ id: z.coerce.number().int().safe(), label: z.string(), zip_code: z.unknown() });
const providerRate = z.object({
  code: z.string().transform((code) => code.toLowerCase()), service: z.string(),
  cost: z.number().int().min(0).max(100000000), etd: z.unknown(),
});

export class ShopError extends Error {
  readonly status: number;

  constructor(code: string, status = 400) {
    super(code);
    this.status = status;
  }
}

async function shippingRequest(path: string, options: RequestInit | undefined, emptyMessage: RegExp) {
  const key = process.env.RAJAONGKIR_API_KEY;
  if (!key) throw new ShopError("shipping_unavailable", 503);
  try {
    const response = await fetch("https://rajaongkir.komerce.id/api/v1/" + path, {
      ...options,
      headers: { key },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const { data, meta } = providerResponse.parse(await response.json());
    if ([400, 404].includes(Number(meta?.code ?? response.status)) && emptyMessage.test(meta?.message ?? "")) return [];
    if (!response.ok || (meta?.code != null && Number(meta.code) !== 200) || !Array.isArray(data)) throw new Error();
    return data;
  } catch {
    throw new ShopError("shipping_unavailable", 503);
  }
}

export async function destinations(query: string): Promise<Destination[]> {
  const data = await shippingRequest("destination/domestic-destination?" + new URLSearchParams({
    search: query, limit: "10", offset: "0",
  }), undefined, /domestic destinations data not found/i);
  return data.flatMap((entry) => {
    const result = providerDestination.safeParse(entry);
    if (!result.success) return [];
    const { id, label, zip_code } = result.data;
    return [{ id, label, postal_code: String(zip_code || "") }];
  });
}

export async function rates(settings: ShopSettings, destination: number, weight: number): Promise<ShippingRate[]> {
  const active = courierCodes.filter(code => settings.couriers?.includes(code));
  if (!settings.origin_id || !active.length) {
    throw new ShopError("shipping_unavailable", 503);
  }
  const responses = await Promise.allSettled(active.map((courier) =>
    shippingRequest("calculate/domestic-cost", {
      method: "POST",
      body: new URLSearchParams({
        origin: String(settings.origin_id), destination: String(destination),
        weight: String(weight), courier, price: "lowest",
      }),
    }, /domestic shipping cost not found/i)));
  const data = responses.flatMap((response) => response.status === "fulfilled" ? response.value : []);
  if (!data.length && responses.some((response) => response.status === "rejected")) {
    throw new ShopError("shipping_unavailable", 503);
  }
  const options = new Map<string, ShippingRate>();
  for (const entry of data) {
    const parsed = providerRate.safeParse(entry);
    if (!parsed.success) continue;
    const { code: courier, service, cost, etd } = parsed.data;
    if (!active.some(code => code === courier)) continue;
    const id = courier + ":" + service;
    const previous = options.get(id);
    if (!previous || previous.cost > cost) {
      options.set(id, { id, courier, service, cost, etd: String(etd ?? "") });
    }
  }
  return [...options.values()];
}
