import type { Metadata } from "next";
import { site } from "../data/site";

export function pageMetadata(title: string, description: string, path: string, image = "home"): Metadata {
  return {
    title: { absolute: `${title} | Tallownara` },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | Tallownara`,
      description,
      url: `${site.url}${path}`,
      siteName: site.name,
      locale: "id_ID",
      type: "website",
      images: [
        {
          url: `/images/og/${image}.jpg`,
          width: 1200,
          height: 630,
          alt: `${title} — Tallownara`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Tallownara`,
      description,
      images: [`/images/og/${image}.jpg`],
    },
  };
}

export type BreadcrumbItem = { href: string; label: string };

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      item: `${site.url}${item.href}`,
    })),
  };
}
