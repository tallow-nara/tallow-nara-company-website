import "server-only";
import type { User } from "@supabase/supabase-js";
import type { ProductRow, ShopDatabase } from "./database";
import { z } from "zod";
import { id, slug, text, uuid, mediaMime, inspectFile } from "./validation";
import { publicDatabase } from "./supabase";
import { ShopError } from "./shipping";
import { value, shopSettings } from "./orders";
import { courierCodes, isTestVariant } from "./ui";

const kind = z.enum(["achievement", "testimonial", "article"]);
const orderState = z.enum(["awaiting_payment", "in_review", "proof_requested", "expired", "paid", "shipped", "picked_up"]);
const image = z.string().max(700).refine((path) => {
  if (!path) return true;
  if (/^\/images\/[\w/-]+\.(?:webp|png|jpe?g)$/i.test(path)) return true;
  return path.startsWith(process.env.NEXT_PUBLIC_SUPABASE_URL + "/storage/v1/object/public/catalog-media/")
    && /\/[a-f0-9-]+\.(?:webp|png|jpg)$/i.test(path);
});
const strings = (length: number) => z.string().trim().max(length);
const sort = z.number().int().min(0).max(100000);
const published = { published: z.boolean(), sort_order: sort };
const step = z.object({ title: strings(150), text: text(1200) });
const productCopy = z.object({
  name: strings(180), description: strings(3000), category: strings(100), imageAlt: strings(180),
  ingredients: z.array(text(180)).max(60), steps: z.array(step).max(30), safety: strings(3000),
});
const copy = z.object({ title: strings(180), body: strings(24000) });
const product = z.object({
  id: id.optional(), slug, ...published,
  shared: z.object({
    image, gallery: z.array(z.object({ src: image, alt: strings(180), alt_en: strings(180).optional(), type: z.enum(["cutout", "photo"]) })).max(12),
    bpom: strings(50).nullable(),
  }),
  translations: z.object({ id: productCopy, en: productCopy }),
});
const variant = z.object({
  id: uuid.optional(), previous_stock: z.number().int().nonnegative().optional(), product_id: id, sku: text(80), label: text(120), label_en: strings(120),
  price: z.number().int().min(1).max(100000000), stock: z.number().int().nonnegative(),
  weight_grams: z.number().int().min(1).max(100000), active: z.boolean(),
});
const content = z.object({
  id: uuid.optional(), kind, slug, ...published,
  shared: z.object({ image, name: strings(180).optional(), rating: z.number().int().min(1).max(5).optional() }),
  translations: z.object({ id: copy, en: copy }),
});
const settings = z.object({
  qris_image: image, qris_merchant: strings(120), bank_name: strings(120),
  bank_number: z.string().regex(/^\d{0,35}$/), bank_holder: strings(180),
  origin_id: z.number().int().positive().nullable(), origin_label: strings(350),
  pickup_address: strings(500),
  couriers: z.array(z.enum(courierCodes)).max(3).transform((codes) => [...new Set(codes)]),
});
const decision = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve"), proof: uuid }),
  z.object({ action: z.literal("request_proof"), proof: uuid, reason: text(1000) }),
  z.object({ action: z.literal("collect") }),
  z.object({ action: z.literal("ship"), courier: text(120), number: text(120) }),
]);

export async function adminRequest(db: ShopDatabase, user: User, request: Request, [section, param]: [string | undefined, string | undefined]) {
  if (request.method === "GET") {
    if (section === "orders") {
      const url = new URL(request.url);
      const state = url.searchParams.get("state");
      const number = url.searchParams.get("number");
      const page = z.coerce.number().int().min(0).max(100000).parse(url.searchParams.get("page") || 0);
      let query = db.from("shop_orders").select("id,number,state,total,created_at,recipient", { count: "exact" })
        .order("number", { ascending: false }).range(page * 30, page * 30 + 29);
      if (state) query = query.eq("state", orderState.parse(state));
      if (number) query = query.eq("number", z.coerce.number().int().positive().parse(number));
      const response = await query;
      return { orders: value(response), count: response.count };
    }
    if (section === "products") return value(await db.from("catalog_products").select("*, catalog_variants(*)").order("sort_order"));
    if (section === "settings") return shopSettings(db);
    if (section === "content") return value(await db.from("site_content").select("*").eq("kind", kind.parse(param)).order("sort_order"));
  }

  if (request.method === "POST") {
    if (section === "media") {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File)) throw new ShopError("invalid_file");
      const type = mediaMime.parse(file.type);
      if (file.size > 4_000_000 || !inspectFile(Buffer.from(await file.arrayBuffer()), type)) throw new ShopError("invalid_file");
      const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[type];
      const path = crypto.randomUUID() + "." + extension;
      const bucket = db.storage.from("catalog-media");
      value(await bucket.upload(path, file, { contentType: type }));
      return { url: bucket.getPublicUrl(path).data.publicUrl };
    }
    const body = await request.json();
    if (section === "team" && !param) {
      const { email, password } = z.strictObject({
        email: z.string().trim().toLowerCase().pipe(z.email().max(254)), password: z.string().min(1).max(72),
      }).parse(body);
      const identity = user.email ? { email: user.email } : { phone: user.phone ?? "" };
      // Verify with an isolated client so the dashboard session keeps its own cookies.
      const verifier = publicDatabase();
      const { data, error } = await verifier.auth.signInWithPassword({ ...identity, password });
      if (error?.status === 429) throw new ShopError("rate_limited", 429);
      if (error || data.user?.id !== user.id) throw new ShopError("admin_password_invalid", 403);
      try {
        value(await db.rpc("invite_shop_admin", { p_actor: user.id, p_email: email }));
      } finally {
        await verifier.auth.signOut({ scope: "local" });
      }
      return { ok: true };
    }
    if (section === "team" && param === "cancel") {
      const { id } = z.strictObject({ id: uuid }).parse(body);
      const now = new Date().toISOString();
      const invitation = value(await db.from("shop_admin_invitations").update({ closed_at: now })
        .eq("id", id).is("closed_at", null).gt("expires_at", now).select("id").maybeSingle());
      if (!invitation) throw new ShopError("invitation_changed", 409);
      return { ok: true };
    }
    if (section === "products") {
      const { id: recordId, ...record } = product.parse(body);
      const previous = recordId
        ? value(await db.from("catalog_products").select("slug, shared, translations").eq("id", recordId).single())
        : null;
      if (recordId && record.slug !== previous?.slug) throw new ShopError("invalid_input");
      if (record.published && (!record.shared.image || Object.values(record.translations).some((item) =>
        !item.name || !item.description || !item.steps.length || !item.ingredients.length || !item.safety))) {
        throw new ShopError("incomplete_translation");
      }
      const update: Omit<ProductRow, "id"> = {
        ...record,
        shared: { color: "sage", ...previous?.shared, ...record.shared },
        translations: {
          id: { ...previous?.translations.id, ...record.translations.id },
          en: { ...previous?.translations.en, ...record.translations.en },
        },
      };
      const query = db.from("catalog_products");
      return value(await (recordId ? query.update(update).eq("id", recordId) : query.insert(update)).select().single());
    }
    if (section === "variants") {
      const { id: recordId, previous_stock, ...record } = variant.parse(body);
      if (record.active && isTestVariant(record)) throw new ShopError("test_variant", 400);
      if (!recordId) return value(await db.from("catalog_variants").insert(record).select().single());
      if (previous_stock === undefined) throw new ShopError("invalid_input");
      const updated = value(await db.from("catalog_variants").update(record).eq("id", recordId)
        .eq("product_id", record.product_id).eq("stock", previous_stock).select().maybeSingle());
      if (!updated) throw new ShopError("stock_unavailable", 409);
      return updated;
    }
    if (section === "content") {
      const { id: recordId, ...record } = content.parse(body);
      if (record.published && (!record.shared.image ||
        (record.kind === "testimonial" && (!record.shared.name || !record.shared.rating)) ||
        Object.values(record.translations).some((item) => !item.body || (record.kind !== "testimonial" && !item.title)))) {
        throw new ShopError("incomplete_translation");
      }
      const query = db.from("site_content");
      return value(await (recordId ? query.update(record).eq("id", recordId) : query.insert(record)).select().single());
    }
    if (section === "settings") {
      const saved = value(await db.from("shop_settings").update({ details: settings.parse(body) }).eq("id", true).select("details").single());
      if (!saved) throw new Error("Missing shop settings");
      return saved.details;
    }
    if (section === "orders") {
      const input = decision.parse(body);
      value(await db.rpc("manage_shop_order", {
        p_order: uuid.parse(param), p_actor: user.id, p_action: input.action, p_proof: "proof" in input ? input.proof : null,
        p_reason: input.action === "request_proof" ? input.reason : null, p_tracking: input.action === "ship" ? { courier: input.courier, number: input.number } : null,
      }));
      return { ok: true };
    }
  }
  throw new ShopError("not_found", 404);
}
