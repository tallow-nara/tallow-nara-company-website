import type { BreadcrumbItem } from "../lib/seo";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import Icon from "./Icon";
import { breadcrumbSchema } from "../lib/seo";

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb">
          {items.map((item, i) => (
            <li key={item.href}>
              {i > 0 && <Icon name="chevron" size={12} />}{" "}
              {i === items.length - 1 ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link href={item.href}>{item.label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(items)} />
    </>
  );
}
