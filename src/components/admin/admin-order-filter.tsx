"use client";

import { useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminOrderFilter({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, startNavigation] = useTransition();

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const params = new URLSearchParams({
      number: String(fields.get("number") ?? ""),
      state: String(fields.get("state") ?? ""),
    });
    startNavigation(() => router.push("/admin?" + params));
  }

  return <form className="admin-order-filter" action="/admin" onSubmit={search}>
    {children}
    <Button type="submit" pendingLabel={pending && "Mencari pesanan…"}><Search aria-hidden />Cari</Button>
  </form>;
}
