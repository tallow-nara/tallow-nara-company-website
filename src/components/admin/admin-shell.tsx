"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { NavigationLink as Link, useNavigationProgress } from "@/components/ui/navigation-progress";
import { LoadingSpinner, LoadingStatus } from "@/components/ui/loading-indicator";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRight, Award, BookOpen, ChevronsUpDown, ClipboardList, Leaf, LogOut, Package, Settings2, Star, Users,
} from "lucide-react";
import { AdminNotice } from "./admin-controls";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { adminSections, isAdminSection, orderListFilters, orderListQuery } from "@/lib/commerce/admin-navigation";
import type { AdminSection } from "@/lib/commerce/admin-navigation";
import { api, errorLabel } from "@/lib/commerce/ui";

const icons = {
  orders: ClipboardList, products: Package, achievement: Award, testimonial: Star, article: BookOpen, settings: Settings2, team: Users,
};

const groups = [
  { label: "Toko", sections: ["orders", "products", "settings"] },
  { label: "Konten", sections: ["achievement", "testimonial", "article"] },
  { label: "Akses", sections: ["team"] },
] as const;

function AdminAccount({ identity }: { identity: string }) {
  const { isMobile } = useSidebar();
  const router = useRouter();
  const { startNavigation } = useNavigationProgress();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await api("auth/logout", {});
      startNavigation(() => {
        router.replace("/admin");
        router.refresh();
      });
    } catch (failure) {
      setError(errorLabel(failure, "id"));
      setPending(false);
    }
  }

  return <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton type="button" size="lg" className="admin-account" aria-label="Menu akun admin" aria-busy={pending}>
            <Avatar className="size-8 shrink-0 rounded-md">
              <AvatarFallback className="admin-avatar rounded-md">{identity.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-semibold">Admin toko</span>
              <span className="truncate text-xs text-muted-foreground">{identity}</span>
            </span>
            {pending ? <LoadingSpinner /> : <ChevronsUpDown className="ml-auto" />}
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side={isMobile ? "top" : "right"} sideOffset={8} className="min-w-52">
          <DropdownMenuLabel>Akun Tallownara</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/" target="_blank" rel="noopener noreferrer"><ArrowUpRight aria-hidden />Lihat situs</Link>
          </DropdownMenuItem>
          <DropdownMenuItem disabled={pending} onSelect={(event) => {
            event.preventDefault();
            void logout();
          }}>
            {pending ? <LoadingStatus label="Sedang keluar…" /> : <><LogOut aria-hidden />Keluar</>}
          </DropdownMenuItem>
          <AdminNotice>{error}</AdminNotice>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>;
}

function AdminSidebar({ active, identity }: { active: AdminSection; identity: string }) {
  const { setOpenMobile } = useSidebar();

  return <Sidebar collapsible="icon">
    <SidebarHeader className="admin-sidebar-header">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild size="lg" tooltip="Tallownara Admin" className="admin-brand">
            <Link href="/admin" aria-label="Tallownara Admin" onClick={() => setOpenMobile(false)}>
              <span className="admin-brand-mark"><Leaf aria-hidden size={17} /></span>
              <span className="grid min-w-0">
                <strong>Tallownara</strong>
                <span>Dashboard admin</span>
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <nav aria-label="Menu admin">
        {groups.map(({ label, sections }) => (
          <SidebarGroup key={label}>
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarMenu>
              {sections.map((section) => {
                const { label, href } = adminSections[section];
                const Icon = icons[section];
                return <SidebarMenuItem key={section}>
                  <SidebarMenuButton asChild isActive={active === section} tooltip={label} className="admin-nav-link">
                    <Link href={href} aria-current={active === section ? "page" : undefined} onClick={() => setOpenMobile(false)}>
                      <Icon aria-hidden /><span>{label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>;
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </nav>
    </SidebarContent>
    <SidebarFooter className="admin-sidebar-footer"><AdminAccount identity={identity} /></SidebarFooter>
    <SidebarRail aria-label="Tampilkan atau sembunyikan sidebar" title="Tampilkan atau sembunyikan sidebar" />
  </Sidebar>;
}

function OrderBreadcrumb() {
  const search = useSearchParams();
  const query = orderListQuery(orderListFilters(Object.fromEntries(search)));
  return <BreadcrumbItem><BreadcrumbLink asChild><Link href={"/admin" + query}>Pesanan</Link></BreadcrumbLink></BreadcrumbItem>;
}

export function AdminShell({ children, identity, defaultOpen }: {
  children: ReactNode;
  identity: string;
  defaultOpen: boolean;
}) {
  const pathname = usePathname();
  const section = pathname.split("/")[2] || "orders";
  const active = isAdminSection(section) ? section : "orders";
  const orderDetail = active === "orders" && pathname.startsWith("/admin/orders/");

  return <SidebarProvider defaultOpen={defaultOpen} className="admin-shell">
    <AdminSidebar active={active} identity={identity} />
    <SidebarInset id="main-content" tabIndex={-1} className="min-w-0">
      <header className="admin-toolbar">
        <SidebarTrigger aria-label="Tampilkan atau sembunyikan sidebar" />
        <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
        <Breadcrumb aria-label="Lokasi di dashboard">
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:block">
              <BreadcrumbLink asChild><Link href="/admin">Admin</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:block" />
            {orderDetail ? <>
              <OrderBreadcrumb />
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Detail pesanan</BreadcrumbPage></BreadcrumbItem>
            </> : <BreadcrumbItem><BreadcrumbPage>{adminSections[active].label}</BreadcrumbPage></BreadcrumbItem>}
          </BreadcrumbList>
        </Breadcrumb>
      </header>
      {children}
    </SidebarInset>
  </SidebarProvider>;
}
