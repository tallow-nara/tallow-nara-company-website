import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { AdminShell } from "@/components/admin/admin-shell";
import { currentAdminUser, isAdmin } from "@/lib/commerce/supabase";
import "./admin.css";

export const metadata = { title: "Dashboard Tallownara", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await currentAdminUser();
  if (!user || !isAdmin(user)) return <div className="admin-gate">{children}</div>;

  const sidebarState = (await cookies()).get("sidebar_state")?.value;
  return <AdminShell identity={user.email || user.phone || "Administrator"} defaultOpen={sidebarState !== "false"}>
    {children}
  </AdminShell>;
}
