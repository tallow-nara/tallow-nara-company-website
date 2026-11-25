import { site } from "../data/site";

export function pageMetadata(title, description, path, image = "home") {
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

export function breadcrumbSchema(items) {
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
