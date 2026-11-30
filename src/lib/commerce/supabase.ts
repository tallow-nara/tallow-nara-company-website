import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import type { Database, ShopDatabase } from "./database";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { cookies } from "next/headers";

function publicCredentials(): [string, string] {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return [url, key];
}

export function configured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export function publicDatabase() {
  return createClient<Database>(...publicCredentials(), { auth: { persistSession: false } });
}

export function backend() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("The Supabase server credentials are not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function sessionClient() {
  const jar = await cookies();
  return createServerClient<Database>(...publicCredentials(), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(entries) {
        try {
          entries.forEach(({ name, value, options }) => jar.set(name, value, {
            ...options, httpOnly: true, sameSite: "lax",
          }));
        } catch {
          // The proxy handles refresh before a Server Component renders.
        }
      },
    },
  });
}

export async function verifiedUser(client: ShopDatabase) {
  const { data } = await client.auth.getUser();
  const user = data.user;
  return user?.email_confirmed_at || user?.phone_confirmed_at ? user : null;
}

export function isAdmin(user: User | null) {
  return user?.app_metadata?.role === "admin";
}


export const currentAdminUser = cache(async () => {
  if (!configured()) return null;
  return verifiedUser(await sessionClient());
});
