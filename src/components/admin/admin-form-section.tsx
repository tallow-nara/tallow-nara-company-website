import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function AdminFormSection({ icon, title, description, children }: {
  icon: ReactNode; title: string; description?: string; children: ReactNode;
}) {
  return <Card className="admin-form-section">
    <CardHeader className="form-section-heading">
      <span className="admin-icon">{icon}</span>
      <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
    </CardHeader>
    <CardContent className="form-section-fields">{children}</CardContent>
  </Card>;
}
