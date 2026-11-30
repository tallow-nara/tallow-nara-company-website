import "server-only";
import { cookies } from "next/headers";
import type { ShopDatabase } from "./database";

export const recoveryRequestCookie = "tallownara-recovery-request";
export const recoverySessionCookie = "tallownara-recovery-session";
export const recoveryCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 15 * 60,
};

export async function authSessionId(client: ShopDatabase) {
  const { data } = await client.auth.getClaims();
  const id = data?.claims?.session_id;
  return typeof id === "string" && id ? id : null;
}

export async function hasRecoverySession(client: ShopDatabase) {
  const expected = (await cookies()).get(recoverySessionCookie)?.value;
  return Boolean(expected && expected === await authSessionId(client));
}
