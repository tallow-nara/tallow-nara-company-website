import { catalog, content } from "../lib/commerce/catalog";
import { localPath } from "../lib/commerce/ui";
import { site } from "../data/site";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const [products, articles] = await Promise.all([catalog(), content("article")]);
  const paths = [
    "/", "/shop", "/about", "/contact", "/articles",
    ...products.map((product) => "/products/" + product.slug),
    ...articles.map((article) => "/articles/" + article.slug),
  ];
  return paths.flatMap((path) => {
    const id = site.url + (path === "/" ? "" : path);
    const en = site.url + localPath("en", path);
    const alternates = { languages: { id, en } };
    return [{ url: id, alternates }, { url: en, alternates }];
  });
}
