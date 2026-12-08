import assert from "node:assert/strict";
import { products } from "../src/data/products.ts";
import { site } from "../src/data/site.ts";

const base = process.env.TEST_URL || "http://127.0.0.1:3005";
const indexable = process.env.EXPECT_INDEXABLE === "true";
const paths = [
  "/",
  "/shop",
  "/about",
  "/contact",
  ...products.map((p) => `/products/${p.slug}`),
];
const titles = new Set();
const socialImages = new Set();
for (const path of paths) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${path}: one H1`);
  assert.ok(html.includes('lang="id"'));
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title);
  assert.ok(!titles.has(title), `${path}: unique title`);
  titles.add(title);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, `${path}: canonical URL`);
  assert.equal(new URL(canonical).href, new URL(site.url + path).href);
  assert.ok(html.includes('name="description"'));
  const social = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(social, `${path}: social image`);
  assert.ok(!socialImages.has(social), `${path}: unique OG image`);
  socialImages.add(social);
  assert.equal((await fetch(base + new URL(social).pathname)).status, 200);
  assert.equal(
    html.includes('content="noindex, follow"'),
    !indexable,
    `${path}: robots policy`,
  );
  assert.ok(!/href="#"/.test(html), `${path}: no placeholder links`);
  assert.ok(!html.includes("aggregateRating"));
  assert.ok(!html.includes('"@type":"Offer"'));
  for (const match of html.matchAll(
    /<script type="application\/ld\+json">(.*?)<\/script>/g,
  ))
    JSON.parse(match[1]);
  const product = products.find((p) => path.endsWith("/" + p.slug));
  if (product) {
    assert.ok(html.includes(product.name));
    assert.ok(html.includes("Lihat di Shopee"));
    for (const ingredient of product.ingredients)
      assert.ok(html.includes(ingredient.replace(/&/g, "&amp;")));
  }
  console.log(`PASS ${path}: HTML, title, canonical, OG, indexing, content`);
}
assert.equal((await fetch(base + "/products/does-not-exist")).status, 404);
assert.equal((await fetch(base + "/does-not-exist")).status, 404);
const sitemap = await (await fetch(base + "/sitemap.xml")).text();
for (const p of paths)
  assert.ok(sitemap.includes(site.url + (p === "/" ? "" : p)));
const robots = await (await fetch(base + "/robots.txt")).text();
assert.ok(robots.includes(indexable ? "Allow: /" : "Disallow: /"));
assert.equal((await fetch(base + "/pdf/Product%20Catalog%20Tallownara.pdf")).status, 200);
console.log("PASS unknown routes, sitemap, robots, brochure");

for (const path of ["/en", "/en/shop", "/en/about", "/en/contact", "/en/articles", ...products.map((product) => "/en/products/" + product.slug)]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.ok(html.includes('lang="en"'), `${path}: English document language`);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${path}: one H1`);
  assert.ok(html.includes('hrefLang="id"') || html.includes('hreflang="id"'), `${path}: language switch`);
  assert.ok(sitemap.includes(site.url + path), `${path}: sitemap entry`);
}
assert.equal((await fetch(base + "/en/products/does-not-exist")).status, 404);
assert.equal((await fetch(base + "/articles")).status, 200);
console.log("PASS articles and English routes, language attributes, and sitemap");
