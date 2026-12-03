export const adminSections = {
  orders: { label: "Pesanan", href: "/admin" },
  products: { label: "Produk", href: "/admin/products" },
  achievement: { label: "Pencapaian", href: "/admin/achievement" },
  testimonial: { label: "Testimoni", href: "/admin/testimonial" },
  article: { label: "Artikel", href: "/admin/article" },
  team: { label: "Tim admin", href: "/admin/team" },
  settings: { label: "Pengaturan toko", href: "/admin/settings" },
} as const;

export type AdminSection = keyof typeof adminSections;

export function isAdminSection(section: string): section is AdminSection {
  return Object.hasOwn(adminSections, section);
}
