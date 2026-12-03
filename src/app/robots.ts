import { site, isIndexable } from "../data/site";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      ...(isIndexable() ? { allow: "/" } : { disallow: "/" }),
    },
    ...(isIndexable() ? { sitemap: `${site.url}/sitemap.xml` } : {}),
  };
}
