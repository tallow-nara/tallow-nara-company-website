import type { ReactNode } from "react";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { OrderState } from "@/lib/commerce/types";
import { statusLabel } from "@/lib/commerce/ui";

export function AdminPage({ title, description, action, back, children }: {
  title: string;
  description?: string;
  action?: ReactNode;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return <section className="admin-page" aria-labelledby="admin-page-title">
    {back && <Button asChild variant="link" className="admin-back">
      <Link href={back.href}><ArrowLeft aria-hidden />{back.label}</Link>
    </Button>}
    <header className="admin-page-heading">
      <div><h1 id="admin-page-title">{title}</h1>{description && <p>{description}</p>}</div>
      {action}
    </header>
    {children}
  </section>;
}

export function AdminEmpty({ icon, title, description, children }: {
  icon: ReactNode; title: string; description?: string; children?: ReactNode;
}) {
  return <Empty className="admin-empty">
    <EmptyHeader>
      <EmptyMedia variant="icon">{icon}</EmptyMedia>
      <EmptyTitle>{title}</EmptyTitle>
      {description && <EmptyDescription>{description}</EmptyDescription>}
    </EmptyHeader>
    {children}
  </Empty>;
}

export function PublicationBadge({ published }: { published: boolean }) {
  return <Badge variant="outline" className="admin-status" data-tone={published ? "green" : "neutral"}>
    {published ? "Terbit" : "Draf"}
  </Badge>;
}

export function OrderBadge({ state }: { state: OrderState }) {
  const tone = {
    awaiting_payment: "neutral", in_review: "amber", proof_requested: "rose",
    expired: "neutral", paid: "green", shipped: "blue", picked_up: "green",
  }[state];
  return <Badge variant="outline" className="admin-status" data-tone={tone}>{statusLabel(state, "id")}</Badge>;
}
