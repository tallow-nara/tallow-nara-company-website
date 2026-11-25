import { products } from "../data/products";
import { site } from "../data/site";
export default function sitemap() {
  return [
    "",
    "/shop",
    "/about",
    "/contact",
    ...products.map((p) => `/products/${p.slug}`),
  ].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: path.startsWith("/products/") ? "monthly" : "weekly",
    priority: path === "" ? 1 : path === "/shop" ? 0.9 : 0.7,
  }));
}
