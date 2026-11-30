import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { products, getProduct, ingredients } from "../src/data/products.ts";
import { isIndexable, whatsappUrl } from "../src/data/site.ts";

test("the approved three-product catalogue has unique working detail routes and no price/rating data", () => {
  assert.deepEqual(
    products.map((p) => p.slug),
    [
      "luxury-calendula-tallow-balm",
      "tallow-balm-multifungsi",
      "nourishing-tallow-liquid-soap",
    ],
  );
  for (const p of products) {
    assert.equal(getProduct(p.slug), p);
    assert.ok(p.sources.length);
    assert.ok(p.steps.length);
    assert.ok(!("price" in p));
    assert.ok(!("rating" in p));
    assert.ok(!("safeForAll" in p));
  }
  assert.equal(getProduct("missing-product"), undefined);
});
test("product CTAs map to the correct approved Shopee listing and encode the product in WhatsApp", () => {
  const ids: Record<string, string> = {
    calendula: "20985911016",
    multifungsi: "18585542253",
    soap: "56603458067",
  };
  for (const p of products) {
    const shopee = new URL(p.shopee);
    assert.equal(shopee.host, "shopee.co.id");
    assert.ok(shopee.pathname.endsWith(`40064382.${ids[p.id]}`));
    const wa = new URL(whatsappUrl(p.name));
    assert.equal(wa.hostname, "wa.me");
    assert.equal(wa.pathname, "/628158192911");
    assert.ok(wa.searchParams.get("text")?.includes(p.name));
  }
});
test("every gallery asset exists, with only sourced BPOM labels on the approved products", () => {
  for (const p of products) {
    for (const image of p.gallery) {
      assert.ok(fs.existsSync(`public${image.src}`));
      assert.ok(image.alt.length > 10);
    }
  }
  assert.equal(products[0].bpom, "NA18250118219");
  assert.equal(products[1].bpom, null);
  assert.equal(products[2].bpom, "NA18250702788");
  for (const ingredient of ingredients)
    assert.ok(products.some((p) => p.ingredientIds.includes(ingredient.id)));
});
test("preview cannot become indexable even if the explicit production flag leaks into its environment", () => {
  assert.equal(isIndexable({}), false);
  assert.equal(isIndexable({ SITE_INDEXABLE: "false" }), false);
  assert.equal(isIndexable({ SITE_INDEXABLE: "true" }), true);
  assert.equal(isIndexable({ VERCEL_ENV: "production" }), true);
  assert.equal(
    isIndexable({ VERCEL_ENV: "preview", SITE_INDEXABLE: "true" }),
    false,
  );
  assert.equal(
    isIndexable({ VERCEL_ENV: "development", SITE_INDEXABLE: "true" }),
    false,
  );
});
