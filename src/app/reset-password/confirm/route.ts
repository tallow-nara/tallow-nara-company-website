import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authSessionId, recoveryCookieOptions, recoveryRequestCookie, recoverySessionCookie } from "@/lib/commerce/password-recovery";
import { findRecoveryFlow } from "@/lib/commerce/recovery-flow";
import { configured, sessionClient } from "@/lib/commerce/supabase";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = new URL("/reset-password", url);
  const code = url.searchParams.get("code");
  if (url.searchParams.has("error") || url.searchParams.has("error_code")) {
    next.searchParams.set("reason", "invalid-link");
  }
  const jar = await cookies();
  const flow = code ? findRecoveryFlow(jar, url.searchParams.get("sb_flow_id")) : null;

  if (configured() && code && flow) {
    const client = await sessionClient();
    const { data, error } = await client.auth.exchangeCodeForSession(code, flow);
    if (!error && "redirectType" in data && data.redirectType === "recovery") {
      const sessionId = await authSessionId(client);
      if (sessionId) {
        jar.set(recoverySessionCookie, sessionId, { ...recoveryCookieOptions, secure: url.protocol === "https:" });
        jar.delete(recoveryRequestCookie);
      }
    }
  }
  const response = NextResponse.redirect(next);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
