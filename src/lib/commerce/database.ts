import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CartItem, ContentCopy, ContentKind, ContentShared, Locale, OrderAction, OrderInput, OrderLine,
  OrderPayment, OrderShipping, OrderState, PaymentMethod, ProductCopy, ProductShared, ProofMime, SavedShipping, ShopSettings, Tracking,
} from "./types";

type Table<Row, Insert = Partial<Row>, Relationships extends Relation[] = []> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Insert>;
  Relationships: Relationships;
};

type Relation = {
  foreignKeyName: string;
  columns: string[];
  referencedRelation: string;
  referencedColumns: string[];
};

type Reference<Name extends string, Column extends string, Target extends string> = {
  foreignKeyName: Name;
  columns: [Column];
  referencedRelation: Target;
  referencedColumns: ["id"];
  isOneToOne: false;
};

export type AdminInvitationRow = {
  id: string;
  email: string;
  invited_by: string;
  created_at: string;
  expires_at: string;
  accepted_by: string | null;
  accepted_at: string | null;
  closed_at: string | null;
};

export type ProductRow = {
  id: string;
  slug: string;
  published: boolean;
  sort_order: number;
  shared: ProductShared;
  translations: Record<Locale, ProductCopy>;
};
export type VariantRow = {
  id: string;
  product_id: string;
  sku: string;
  label: string;
  label_en: string;
  price: number;
  weight_grams: number;
  stock: number;
  reserved: number;
  active: boolean;
};
export type ContentRow = {
  id: string;
  kind: ContentKind;
  slug: string;
  published: boolean;
  sort_order: number;
  shared: ContentShared;
  translations: Record<Locale, ContentCopy>;
  created_at: string;
};
export type OrderRow = {
  id: string;
  number: number;
  buyer_id: string;
  request_id: string;
  state: OrderState;
  recipient: OrderInput["recipient"];
  shipping: OrderShipping;
  payment: OrderPayment;
  lines: OrderLine[];
  subtotal: number;
  total: number;
  created_at: string;
  expires_at: string;
  review_reason: string | null;
  current_proof_id: string | null;
  tracking: Tracking | null;
};
export type ProofRow = { id: string; order_id: string; object_path: string; mime_type: ProofMime; created_at: string };
type EventRow = {
  id: number;
  order_id: string;
  actor_id: string | null;
  proof_id: string | null;
  action: OrderAction;
  reason: string | null;
  created_at: string;
};
export type AdminProduct = ProductRow & { catalog_variants: VariantRow[] };
export type OrderDetailRow = OrderRow & { order_proofs: ProofRow[]; order_events: EventRow[]; display_state: OrderState };
export type AccountOrder = Pick<OrderRow, "id" | "number" | "state" | "total" | "created_at" | "expires_at">;
export type AccountProfile = { display_name: string; shipping: SavedShipping | null };

export type Database = {
  public: {
    Tables: {
      shop_customer_profiles: Table<AccountProfile & { user_id: string }, Partial<AccountProfile> & { user_id: string }>;
      shop_admin_invitations: Table<AdminInvitationRow, { closed_at: string }>;
      catalog_products: Table<ProductRow, Omit<ProductRow, "id"> & { id?: string }>;
      catalog_variants: Table<VariantRow, Omit<VariantRow, "id" | "reserved"> & { id?: string }, [
        Reference<"catalog_variants_product_id_fkey", "product_id", "catalog_products">,
      ]>;
      site_content: Table<ContentRow, Omit<ContentRow, "id" | "created_at"> & { id?: string }>;
      shop_settings: Table<{ id: boolean; details: ShopSettings }>;
      shop_orders: Table<OrderRow, never, [Reference<"shop_orders_current_proof_fkey", "current_proof_id", "order_proofs">]>;
      order_proofs: Table<ProofRow, never, [Reference<"order_proofs_order_id_fkey", "order_id", "shop_orders">]>;
      order_events: Table<EventRow, never, [
        Reference<"order_events_order_id_fkey", "order_id", "shop_orders">,
        Reference<"order_events_proof_id_fkey", "proof_id", "order_proofs">,
      ]>;
    };
    Views: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
    Functions: {
      invite_shop_admin: { Args: { p_actor: string; p_email: string }; Returns: undefined };
      accept_shop_admin_invitation: { Args: { p_user: string }; Returns: undefined };
      place_shop_order: {
        Args: {
          p_buyer: string; p_request: string; p_items: CartItem[]; p_recipient: OrderInput["recipient"];
          p_shipping: OrderShipping; p_method: PaymentMethod; p_subtotal: number; p_weight: number; p_locale: Locale;
        };
        Returns: OrderRow;
      };
      submit_order_proof: {
        Args: { p_order: string; p_buyer: string; p_path: string; p_mime: ProofMime };
        Returns: string;
      };
      manage_shop_order: {
        Args: {
          p_order: string; p_actor: string; p_action: "approve" | "request_proof" | "ship" | "collect";
          p_proof: string | null; p_reason: string | null; p_tracking: Tracking | null;
        };
        Returns: undefined;
      };
      expire_shop_orders: { Args: Record<never, never>; Returns: number };
    };
  };
};

export type ShopDatabase = SupabaseClient<Database>;
