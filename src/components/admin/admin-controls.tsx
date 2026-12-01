import { CircleAlert, CircleCheck } from "lucide-react";
import { cloneElement, useId } from "react";
import type { ReactElement, ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

export function AdminField({ label, hint, children, horizontal = false }: {
  label: string;
  hint?: string;
  children: ReactElement<{ id?: string; "aria-describedby"?: string }>;
  horizontal?: boolean;
}) {
  const generatedId = useId();
  const id = children.props.id ?? generatedId;
  const hintId = hint ? id + "-hint" : undefined;
  const control = cloneElement(children, {
    id, "aria-describedby": [children.props["aria-describedby"], hintId].filter(Boolean).join(" ") || undefined,
  });
  return <Field className="gap-2" orientation={horizontal ? "horizontal" : "vertical"}>
    {horizontal && control}
    <FieldLabel htmlFor={id}>{label}</FieldLabel>
    {!horizontal && control}
    {hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
  </Field>;
}

export function AdminNotice({ children, error = true }: { children: ReactNode; error?: boolean }) {
  if (!children) return null;
  return <Alert variant={error ? "destructive" : "default"} role={error ? "alert" : "status"}>
    {error ? <CircleAlert aria-hidden /> : <CircleCheck aria-hidden />}
    <AlertDescription>{children}</AlertDescription>
  </Alert>;
}

export function AdminDisclosure({ title, children }: { title: ReactNode; children: ReactNode }) {
  return <Card className="gap-0 px-4 py-0">
    <Accordion type="single" collapsible>
      <AccordionItem value="content">
        <AccordionTrigger>{title}</AccordionTrigger>
        <AccordionContent forceMount>{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  </Card>;
}
