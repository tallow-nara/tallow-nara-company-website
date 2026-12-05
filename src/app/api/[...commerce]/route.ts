import type { User } from "@supabase/supabase-js";
import type { ShopDatabase } from "../../../lib/commerce/database";
import { cookies } from "next/headers";
import { hasRecoverySession, recoveryCookieOptions, recoveryRequestCookie, recoverySessionCookie } from "@/lib/commerce/password-recovery";
import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { backend, configured, isAdmin, sessionClient, verifiedUser } from "../../../lib/commerce/supabase";
import { adminRequest } from "../../../lib/commerce/admin";
import { destinations, ShopError } from "../../../lib/commerce/shipping";
import { getQuote, proofBucket, readOrder, value } from "../../../lib/commerce/orders";
import { accountName, inspectFile, order, phone, proofMime, quote, savedShipping, text, uuid } from "../../../lib/commerce/validation";

const credentials = z.discriminatedUnion("channel", [
  z.object({ channel: z.literal("email"), identifier: z.email().max(254).transform((value) => value.toLowerCase()) }),
  z.object({ channel: z.literal("whatsapp"), identifier: phone }),
]);
const proofInput = z.object({ type: proofMime, size: z.unknown().optional(), path: z.string().optional() });
const newPassword = z.string().min(8).max(72).refine((password) => Buffer.byteLength(password) <= 72);
const authInput = z.object({
  password: z.string().min(1).max(72).optional(), token: z.string().regex(/^\d{6}$/).optional(),
});

async function authRequest(client: ShopDatabase, request: Request, action: string | undefined) {
  if (action === "logout") {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) throw error;
    return { ok: true };
  }
  const body: unknown = await request.json();
  if (action === "request-password-reset") {
    const { identifier } = z.object({ identifier: z.email().max(254) }).parse(body);
    const url = new URL(request.url);
    const { error } = await client.auth.resetPasswordForEmail(identifier.toLowerCase(), { redirectTo: new URL("/", url).href });
    if (error?.status === 429) {
      throw new ShopError(error.code === "over_email_send_rate_limit" ? "email_rate_limited" : "rate_limited", 429);
    }
    if (error) throw new ShopError("auth_delivery");
    const jar = await cookies();
    jar.delete(recoverySessionCookie);
    jar.set(recoveryRequestCookie, "1", {
      ...recoveryCookieOptions,
      maxAge: 60 * 60,
      secure: url.protocol === "https:",
    });
    return { ok: true };
  }
  if (action === "update-password") {
    const { password } = z.object({ password: newPassword }).parse(body);
    if (!await hasRecoverySession(client)) throw new ShopError("recovery_expired", 403);
    const { error } = await client.auth.updateUser({ password });
    if (error) throw new ShopError(error.code === "same_password" ? "same_password" : "password_update_failed");
    (await cookies()).delete(recoverySessionCookie);
    const { error: logoutError } = await client.auth.signOut({ scope: "global" });
    if (logoutError) console.error("Session sign-out after password reset failed", logoutError.code);
    return { ok: true };
  }
  const { channel, identifier } = credentials.parse(body);
  const { token, password } = authInput.parse(body);
  const identity = channel === "email" ? { email: identifier } : { phone: identifier };
  let result;
  if (action === "register" && password && password.length >= 8 && Buffer.byteLength(password) <= 72) {
    result = await client.auth.signUp({
      ...identity, password, options: channel === "whatsapp" ? { channel: "whatsapp" } : {},
    });
  } else if (action === "verify" && token) {
    result = await client.auth.verifyOtp(channel === "email"
      ? { email: identifier, token, type: "signup" }
      : { phone: identifier, token, type: "sms" });
  } else if (action === "login" && password) {
    result = await client.auth.signInWithPassword({ ...identity, password });
  } else if (action === "resend" && channel === "email") {
    result = await client.auth.resend({ email: identifier, type: "signup" });
  } else {
    throw new ShopError("invalid_input");
  }
  if (result.error) {
    if (result.error.status === 429) throw new ShopError("rate_limited", 429);
    if (["email_not_confirmed", "phone_not_confirmed"].includes(result.error.code ?? "")) throw new ShopError("unverified", 403);
    throw new ShopError(action === "register" || action === "resend" ? "auth_delivery" : "auth_invalid");
  }
  return { verified: Boolean(result.data.session) };
}

async function proofRequest(client: ShopDatabase, db: ShopDatabase, user: User, request: Request, orderId: string, action: string) {
  const saved = value(await readOrder(client, orderId));
  if (!saved || saved.buyer_id !== user.id) throw new ShopError("not_found", 404);
  const bucket = proofBucket(db);
  const body = proofInput.parse(await request.json());
  const type = body.type;
  if (action === "proof-upload") {
    if (!["awaiting_payment", "proof_requested"].includes(saved.state) || Date.parse(saved.expires_at) <= Date.now()) {
      throw new ShopError("proof_closed", 409);
    }
    z.number().int().positive().max(5242880).parse(body.size);
    const path = user.id + "/" + orderId + "/" + crypto.randomUUID();
    return value(await bucket.createSignedUploadUrl(path));
  }
  const prefix = user.id + "/" + orderId + "/";
  if (typeof body.path !== "string" || !body.path.startsWith(prefix)) throw new ShopError("invalid_file");
  uuid.parse(body.path.slice(prefix.length));
  if (saved.order_proofs.some((proof) => proof.object_path === body.path)) return { ok: true };
  const uploaded = await bucket.download(body.path);
  if (uploaded.error || !uploaded.data || uploaded.data.size > 5242880 || uploaded.data.type !== type ||
      !inspectFile(Buffer.from(await uploaded.data.arrayBuffer()), type)) {
    throw new ShopError("invalid_file");
  }
  value(await db.rpc("submit_order_proof", {
    p_order: orderId, p_buyer: user.id, p_path: body.path, p_mime: type,
  }));
  return { ok: true };
}

async function handle(request: Request, { params }: RouteContext<"/api/[...commerce]">) {
  try {
    if (request.method === "POST") {
      const origin = request.headers.get("origin");
      if (request.headers.get("sec-fetch-site") === "cross-site" ||
        (origin && new URL(origin).host !== request.headers.get("host"))) throw new ShopError("forbidden", 403);
    }
    if (!configured()) throw new ShopError("service_unavailable", 503);
    const [section, param, action] = (await params).commerce;
    const client = await sessionClient();
    if (section === "auth" && request.method === "POST") return respond(await authRequest(client, request, param));
    const user = await verifiedUser(client);
    if (!user) throw new ShopError("unauthorized", 401);
    if (section === "account" && !action && request.method === "POST") {
      const body: unknown = await request.json();
      const changes = param === "profile"
        ? z.object({ display_name: accountName }).parse(body)
        : param === "address"
          ? z.object({ shipping: savedShipping }).parse(body)
          : null;
      if (!changes) throw new ShopError("not_found", 404);
      return respond(value(await client.from("shop_customer_profiles")
        .upsert({ user_id: user.id, ...changes }, { onConflict: "user_id", defaultToNull: false })
        .select("display_name,shipping").single()));
    }
    if (section === "admin-access" && param === "accept" && !action && request.method === "POST") {
      if (!user.email_confirmed_at) throw new ShopError("admin_invitation_unavailable", 403);
      value(await backend().rpc("accept_shop_admin_invitation", { p_user: user.id }));
      // RLS reads the role from the JWT, so fetch the new claim before opening the dashboard.
      const { error } = await client.auth.refreshSession();
      if (error) throw new ShopError("unauthorized", 401);
      return respond({ ok: true });
    }
    if (section === "admin") {
      if (!isAdmin(user)) throw new ShopError("forbidden", 403);
      return respond(await adminRequest(backend(), user, request, [param, action]));
    }
    if (section === "shipping") {
      if (param === "destinations" && request.method === "GET") {
        const query = text(100).min(3).parse(new URL(request.url).searchParams.get("q"));
        return respond(await destinations(query));
      }
      if (param === "quote" && request.method === "POST") {
        const input = quote.parse(await request.json());
        return respond(await getQuote(backend(), input.items, input.destination));
      }
    }
    if (section === "orders") {
      if (request.method === "GET" && !param) {
        const page = z.coerce.number().int().min(0).max(100000).parse(new URL(request.url).searchParams.get("page") || 0);
        return respond(value(await client.from("shop_orders").select("id,number,state,total,created_at")
          .eq("buyer_id", user.id).order("number", { ascending: false }).range(page * 30, page * 30 + 29)));
      }
      if (request.method === "GET" && param) {
        const saved = value(await readOrder(client, uuid.parse(param)));
        if (!saved) throw new ShopError("not_found", 404);
        if (action) {
          if (!isAdmin(user) && saved.buyer_id !== user.id) throw new ShopError("not_found", 404);
          const proofId = uuid.parse(action);
          const proof = saved.order_proofs.find((entry) => entry.id === proofId);
          if (!proof) throw new ShopError("not_found", 404);
          const signed = value(await proofBucket(backend()).createSignedUrl(proof.object_path, 300, {
            download: proof.mime_type === "application/pdf" ? "bukti-pembayaran.pdf" : undefined,
          }));
          if (!signed) throw new ShopError("service_unavailable", 503);
          return respond({ url: signed.signedUrl });
        }
        if (!isAdmin(user) && saved.buyer_id !== user.id) throw new ShopError("not_found", 404);
        return respond(saved);
      }
      if (request.method === "POST" && param && (action === "proof-upload" || action === "proof-complete")) {
        return respond(await proofRequest(client, backend(), user, request, uuid.parse(param), action));
      }
      if (request.method === "POST" && !param) {
        const input = order.parse(await request.json());
        const buyerId = user.id;
        async function previousOrder() {
          return value(await client.from("shop_orders").select("id")
            .eq("buyer_id", buyerId).eq("request_id", input.request_id).maybeSingle());
        }
        const previous = await previousOrder();
        if (previous) return respond(previous);
        const db = backend();
        let current;
        try {
          current = await getQuote(db, input.items, input.destination?.id ?? null);
        } catch (error) {
          const concurrentOrder = await previousOrder();
          if (concurrentOrder) return respond(concurrentOrder);
          throw error;
        }
        const option = current.options.find(({ id }) => id === input.rate_id);
        if (!option || option.cost !== input.shipping_cost || current.subtotal !== input.subtotal ||
          (input.destination === null && current.pickup_address !== input.pickup_address)) {
          return respond({ error: "quote_changed", quote: current }, 409);
        }
        const saved = value(await db.rpc("place_shop_order", {
          p_buyer: user.id, p_request: input.request_id, p_items: input.items,
          p_recipient: input.recipient, p_shipping: { ...option, origin_id: current.origin, destination: input.destination, pickup_address: current.pickup_address },
          p_method: input.method, p_subtotal: current.subtotal, p_weight: current.weight, p_locale: input.locale,
        }));
        if (!saved) throw new ShopError("service_unavailable", 503);
        return respond({ id: saved.id });
      }
    }
    throw new ShopError("not_found", 404);
  } catch (error) {
    if (error instanceof ShopError) return respond({ error: error.message }, error.status);
    if (error instanceof ZodError || error instanceof SyntaxError) return respond({ error: "invalid_input" }, 400);
    const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
    console.error("Commerce request failed", code ?? (error instanceof Error ? error.name : "unknown"));
    return respond({ error: "service_unavailable" }, 503);
  }
}

function respond(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export const GET = handle;
export const POST = handle;
