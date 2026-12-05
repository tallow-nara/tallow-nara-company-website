import type { Locale, OrderState, PaymentMethod, Quote } from "./types";

export function localPath(locale: Locale, path: string) {
  return locale === "en" ? "/en" + (path === "/" ? "" : path) : path;
}

export function accountDestination(next: unknown, locale: Locale) {
  if (typeof next !== "string") return undefined;
  const path = locale === "en" ? next.startsWith("/en/") && next.slice(3) : next;
  if (path === "/checkout" || (path && /^\/account\/orders\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(path))) {
    return path;
  }
}

export function isTestVariant({ label, label_en }: { label: string; label_en?: string | null }) {
  return [label, label_en].some((value) => value?.trim().toLowerCase() === "dummy - uji coba");
}

export function navigationFor(locale: Locale) {
  return [
    ["/", "Beranda", "Home"], ["/shop", "Produk", "Products"],
    ["/about", "Cerita Kami", "Our Story"], ["/articles", "Artikel", "Articles"],
    ["/contact", "Hubungi Kami", "Contact"], ["/cart", "Keranjang", "Cart"],
    ["/account", "Akun", "Account"],
  ].map(([path, id, en]) => ({ href: localPath(locale, path), label: locale === "en" ? en : id }));
}

export function money(amount: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "en" ? "en-ID" : "id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0,
  }).format(amount);
}

export const courierCodes = ["jnt", "lion", "wahana"] as const;
export function courierLabel(code: string) {
  const labels: Record<string, string> = { jnt: "JNT", lion: "LION Parcel", wahana: "Wahana", pickup: "Self pick up" };
  return labels[code] ?? code.toUpperCase();
}

export const orderStates = {
  awaiting_payment: ["Menunggu pembayaran", "Awaiting payment"],
  in_review: ["Menunggu verifikasi", "Awaiting verification"],
  proof_requested: ["Bukti baru diminta", "New proof requested"],
  expired: ["Kedaluwarsa", "Expired"],
  paid: ["Lunas", "Paid"],
  picked_up: ["Sudah diambil", "Picked up"],
  shipped: ["Dikirim", "Shipped"],
} satisfies Record<OrderState, [string, string]>;

export function statusLabel(state: OrderState, locale: Locale) {
  return orderStates[state]?.[locale === "en" ? 1 : 0] ?? state;
}

export function formatDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "id-ID", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
  }).format(new Date(value)) + " WIB";
}

const errors: Record<string, [string, string]> = {
  already_admin: ["Email ini sudah memiliki akses admin.", "This email already has admin access."],
  invitation_pending: ["Undangan untuk email ini masih berlaku.", "This email already has a pending invitation."],
  invitation_changed: ["Undangan sudah ditutup atau kedaluwarsa.", "The invitation is closed or expired."],
  admin_invitation_unavailable: ["Tidak ada undangan aktif untuk email ini. Periksa akun Anda atau hubungi admin toko.", "There is no active invitation for this email. Check your account or contact a store administrator."],
  admin_password_invalid: ["Kata sandi admin Anda tidak cocok.", "Your admin password did not match."],
  invalid_input: ["Periksa kembali isian Anda.", "Check the information you entered."],
  invalid_file: ["File bukti tidak valid. Periksa format dan ukurannya.", "Check the file format and size."],
  pickup_unavailable: ["Self pick up belum tersedia. Pilih pengiriman dengan kurir.", "Self pick up is unavailable. Choose courier delivery."],
  shipping_unavailable: ["Ongkir gagal dimuat. Coba lagi.", "Shipping rates could not be loaded. Try again."],
  quote_changed: ["Detail pesanan berubah. Periksa kembali layanan dan total.", "Order details changed. Review the service and total."],
  stock_unavailable: ["Stok berubah. Periksa kembali keranjang.", "Availability changed. Review your cart."],
  payment_unavailable: ["Metode pembayaran ini belum tersedia.", "This payment method is unavailable."],
  cart_limit: ["Berat atau nilai keranjang melampaui batas pengiriman.", "The cart exceeds the shipping weight or value limit."],
  proof_closed: ["Waktu unggah sudah habis atau bukti sedang diperiksa.", "The upload window has closed or your proof is already under review."],
  state_changed: ["Status pesanan sudah berubah. Muat ulang detail.", "The order status changed. Reload the details."],
  auth_invalid: ["Data masuk atau kode OTP tidak cocok.", "The credentials or verification code did not match."],
  auth_delivery: ["Kode belum dapat dikirim. Periksa alamat atau nomor dan coba lagi.", "The code could not be sent. Check the address or number and try again."],
  email_rate_limited: ["Kuota email sementara tercapai. Gunakan tautan pemulihan terbaru yang sudah dikirim di browser yang sama.", "The email limit has been reached. Open the most recent reset email in the same browser."],
  rate_limited: ["Terlalu banyak percobaan. Tunggu sebelum mencoba lagi.", "Too many attempts. Wait before trying again."],
  unverified: ["Verifikasi email atau nomor WhatsApp terlebih dahulu.", "Verify your email or WhatsApp number first."],
  unauthorized: ["Masuk kembali untuk melanjutkan.", "Sign in again to continue."],
  forbidden: ["Anda tidak memiliki akses.", "You do not have access."],
  not_found: ["Data tidak ditemukan.", "The requested record could not be found."],
  duplicate: ["Slug atau SKU sudah digunakan.", "The slug or SKU already exists."],
  constraint: ["Periksa stok yang sedang ditahan dan nilai yang dimasukkan.", "Check reserved stock and the values entered."],
  incomplete_translation: ["Lengkapi foto dan konten wajib di kedua bahasa sebelum menerbitkan.", "Complete the required image and content in both languages before publishing."],
  test_variant: ["Isi nama ukuran atau isi kemasan dan periksa harga sebelum mengaktifkan varian uji coba.", "Enter the size or pack contents and check the price before activating the test variant."],
  recovery_expired: ["Sesi pemulihan tidak berlaku. Minta tautan baru.", "The recovery session has expired. Request a new link."],
  same_password: ["Gunakan kata sandi yang berbeda dari kata sandi sebelumnya.", "Choose a password different from your previous password."],
  password_update_failed: ["Kata sandi belum bisa disimpan. Periksa kata sandi atau minta tautan baru.", "Your password could not be saved. Check it or request a new link."],
  service_unavailable: ["Layanan sementara belum tersedia. Coba lagi.", "The service is currently unavailable. Try again."],
};

export function errorLabel(error: unknown, locale: Locale) {
  const code = error instanceof Error && Object.hasOwn(errors, error.message)
    ? error.message : "service_unavailable";
  return errors[code][locale === "en" ? 1 : 0];
}

export function paymentLabel(method: PaymentMethod, locale: Locale) {
  return method === "qris" ? "QRIS" : locale === "en" ? "Bank transfer" : "Transfer bank";
}

export class ApiError extends Error {
  readonly quote?: Quote;

  constructor(message: string, quote?: Quote) {
    super(message);
    this.quote = quote;
  }
}

export async function api<T = unknown>(path: string, body?: object): Promise<T> {
  const form = body instanceof FormData;
  const response = await fetch("/api/" + path, {
    ...(body === undefined ? {} : {
      method: "POST", headers: form ? undefined : { "Content-Type": "application/json" },
      body: form ? body : JSON.stringify(body),
    }),
    cache: "no-store",
  });
  const data: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = data && typeof data === "object" && "error" in data && typeof data.error === "string"
      ? data.error : "service_unavailable";
    if (code === "quote_changed" && data && typeof data === "object" && "quote" in data) {
      const { quoteResponse } = await import("./validation.ts");
      const quote = quoteResponse.safeParse(data.quote);
      throw new ApiError(code, quote.success ? quote.data : undefined);
    }
    throw new ApiError(code || "service_unavailable");
  }
  return data as T;
}
