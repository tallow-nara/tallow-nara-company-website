import fs from "node:fs/promises";
import sharp from "sharp";
import { products } from "../src/data/products.ts";

const palettes = { sage: "#c8d4ac", peach: "#efc3ac", butter: "#f2d574" };
const entries: { id: string; lines: string[]; subtitle: string; product?: (typeof products)[number] }[] = [
  {
    id: "home",
    lines: ["Kebaikan kecil,", "untuk kulit keluarga."],
    subtitle: "Perawatan berbasis tallow Nusantara.",
  },
  {
    id: "shop",
    lines: ["Teman kecil.", "Banyak kebaikan."],
    subtitle: "Kenali tiga pilihan perawatan Tallownara.",
  },
  {
    id: "about",
    lines: ["Lahir dari cinta", "seorang ibu."],
    subtitle: "Cerita kecil di balik Tallownara.",
  },
  {
    id: "contact",
    lines: ["Halo, senang", "bertemu kamu."],
    subtitle: "Mulai dari percakapan kecil.",
  },
  ...products.map((p) => ({
    id: p.id,
    lines:
      p.id === "calendula"
        ? ["Luxury Calendula", "Tallow Balm"]
        : p.id === "soap"
          ? ["Nourishing Tallow", "Liquid Soap"]
          : ["Tallow Balm", "Multifungsi"],
    subtitle: p.label,
    product: p,
  })),
];
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
await fs.mkdir("public/images/og", { recursive: true });
for (const entry of entries) {
  const product = entry.product || products[0];
  const art = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#faf7ee"/><path d="M0 0h1200v18H0Z" fill="#293f32"/><text x="65" y="96" font-family="Georgia,serif" font-size="40" font-weight="bold" fill="#293f32">Tallownara</text><text x="67" y="196" font-family="sans-serif" font-size="14" letter-spacing="3" fill="#293f32">DARI NUSANTARA, DENGAN CINTA</text>${entry.lines.map((line, i) => `<text x="62" y="${280 + i * 78}" font-family="Georgia,serif" font-size="64" ${i === 1 ? 'font-style="italic"' : ""} fill="#293f32">${escape(line)}</text>`).join("")}<path d="M68 380q200-15 485 0" fill="none" stroke="#f2d574" stroke-width="9" stroke-linecap="round"/><text x="66" y="434" font-family="sans-serif" font-size="19" fill="#596452">${escape(entry.subtitle)}</text><text x="66" y="560" font-family="sans-serif" font-size="16" fill="#293f32">www.tallownara.com</text><rect x="770" y="85" width="345" height="455" rx="170" fill="${palettes[product.color]}"/><path d="M770 500q190-35 356 30v58H730Z" fill="#efc3ac"/><path d="m1102 73 7 25 23-10-16 18 22 9-24 3 2 24-14-21-22 18 10-24-23-11 27 1Z" fill="none" stroke="#293f32" stroke-width="2"/></svg>`;
  const image = await sharp(`public${product.image}`)
    .resize({ width: 345, height: 420, fit: "inside" })
    .toBuffer();
  const meta = await sharp(image).metadata();
  await sharp(Buffer.from(art))
    .composite([
      {
        input: image,
        left: Math.round(942 - meta.width / 2),
        top: Math.round(310 - meta.height / 2),
      },
    ])
    .jpeg({ quality: 86 })
    .toFile(`public/images/og/${entry.id}.jpg`);
}
console.log(`Created ${entries.length} page-specific social images.`);
