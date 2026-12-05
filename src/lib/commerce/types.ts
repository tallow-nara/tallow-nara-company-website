import type { z } from "zod";
import type { destination, items, locale, method, order, proofMime, quoteResponse, savedShipping } from "./validation";

export type Locale = z.infer<typeof locale>;
export type PaymentMethod = z.infer<typeof method>;
export type CartItem = z.infer<typeof items>[number];
export type Destination = z.infer<typeof destination>;
export type SavedShipping = z.infer<typeof savedShipping>;
export type OrderInput = z.infer<typeof order>;
export type ProofMime = z.infer<typeof proofMime>;
export type QueryParams = Record<string, string | string[] | undefined>;

export type FaqItem = { question: string; answer: string };
export type GalleryImage = { src: string; alt: string; alt_en?: string; type: "cutout" | "photo" };
export type ProductCopy = {
  name: string;
  description: string;
  category: string;
  imageAlt: string;
  ingredients: string[];
  steps: { title: string; text: string }[];
  safety?: string;
  shortName?: string;
  fullName?: string;
  label?: string;
  story?: string;
  character?: string;
  use?: string;
  benefits?: string[];
  faqs?: FaqItem[];
};
export type ProductShared = {
  image: string;
  gallery: GalleryImage[];
  bpom: string | null;
  color: "sage" | "peach" | "butter";
  shopee?: string;
  ingredientIds?: string[];
  sources?: string[];
};
export type CatalogVariant = { id: string; label: string; price: number; available: number };
export type Product = ProductCopy & ProductShared & { id: string; slug: string };
export type CatalogProduct = Product & { variants: CatalogVariant[] };

export type ContentKind = "achievement" | "testimonial" | "article";
export type ContentCopy = { title: string; body: string };
export type ContentShared = { image: string; name?: string; rating?: number };
export type PublishedContent = ContentCopy & ContentShared & { id: string; slug: string };
export type ShopSettings = {
  qris_image?: string;
  qris_merchant?: string;
  bank_name?: string;
  bank_number?: string;
  bank_holder?: string;
  origin_id?: number | null;
  origin_label?: string;
  pickup_address?: string;
  couriers?: string[];
};
export type Quote = z.infer<typeof quoteResponse>;
export type ShippingRate = Quote["options"][number];
export type OrderShipping = ShippingRate & { origin_id: number | null; destination: Destination | null; pickup_address?: string };
export type OrderPayment =
  | { method: "qris"; image: string; merchant: string }
  | { method: "transfer"; number: string; bank: string; holder: string };
export type OrderState = "awaiting_payment" | "in_review" | "proof_requested" | "expired" | "paid" | "shipped" | "picked_up";
export type OrderAction = "proof_submitted" | "approve" | "request_proof" | "ship" | "collect" | "expire";
export type OrderLine = CartItem & { name: string; label: string; sku: string; price: number; weight_grams: number };
export type Tracking = { courier: string; number: string };
