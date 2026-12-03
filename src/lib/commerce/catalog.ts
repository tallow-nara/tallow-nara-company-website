import "server-only";
import type { CatalogProduct, ContentKind, Locale, PublishedContent } from "./types";
import { cache } from "react";
import { products } from "../../data/products";
import { englishProducts } from "../../data/products-en";
import { configured, publicDatabase } from "./supabase";
import { isTestVariant } from "./ui";

export const catalog = cache(async (locale: Locale = "id"): Promise<CatalogProduct[]> => {
  if (!configured()) return products.map((product) => ({
    ...product, ...(locale === "en" ? englishProducts[product.id] : {}), variants: [],
  }));
  const { data, error } = await publicDatabase().from("catalog_products")
    .select("*, catalog_variants(id, label, label_en, price, stock, reserved)")
    .order("sort_order").order("slug");
  if (error) throw error;
  return data.map(({ id, slug, shared, translations, catalog_variants }) => ({
    ...shared, ...translations[locale], id, slug,
    variants: catalog_variants.filter((variant) => !isTestVariant(variant)).map(({ reserved, stock, label_en, ...variant }) => ({
      ...variant, label: locale === "en" ? label_en || variant.label : variant.label, available: stock - reserved,
    })),
  }));
});

export const content = cache(async (kind: ContentKind, locale: Locale = "id"): Promise<PublishedContent[]> => {
  if (!configured()) return [];
  const { data, error } = await publicDatabase().from("site_content").select("*")
    .eq("kind", kind).order("sort_order").order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(({ id, slug, shared, translations }) => ({
    ...shared, ...translations[locale], id, slug,
  }));
});
