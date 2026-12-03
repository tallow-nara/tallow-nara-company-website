import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { findRecoveryFlow } from "./lib/commerce/recovery-flow";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const params = request.nextUrl.searchParams;
  if (pathname === "/" && (params.has("code") || params.has("error") || params.has("error_code")) &&
      (request.cookies.has("tallownara-recovery-request") || findRecoveryFlow(request.cookies, params.get("sb_flow_id")))) {
    const callback = request.nextUrl.clone();
    callback.pathname = "/reset-password/confirm";
    const redirect = NextResponse.redirect(callback);
    redirect.headers.set("Cache-Control", "private, no-store");
    redirect.headers.set("Referrer-Policy", "no-referrer");
    return redirect;
  }
  request.headers.set("x-tallownara-language", /^\/en(?:\/|$)/.test(pathname) ? "en" : "id");
  request.headers.set("x-tallownara-shell", /^\/(?:admin|reset-password)(?:\/|$)/.test(pathname) ? "admin" : "store");
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !/^\/(?:en\/)?(?:checkout|account|admin)(?:\/|$)/.test(pathname)) return response;

  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(entries, headers) {
        entries.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        entries.forEach(({ name, value, options }) => response.cookies.set(name, value, {
          ...options, httpOnly: true, sameSite: "lax",
        }));
        Object.entries(headers ?? {}).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });
  if (request.cookies.getAll().some(({ name }) => name.startsWith("sb-"))) {
    await client.auth.getClaims();
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
