# Tallownara — Scrapbook Hangat Nusantara

Website Tallownara dengan katalog dan checkout dwibahasa, dashboard admin, serta backend Next.js App Router. Aplikasi, konfigurasi, skrip, dan tes menggunakan TypeScript dalam mode strict.

## Menjalankan

Gunakan Node.js 22.19+ dan npm.

```sh
npm ci
npm run dev
```

Build production lokal:

```sh
npm run build
npm start
```

Font dan gambar tersedia lokal. Build tidak memerlukan Google Fonts, API key, database, ataupun layanan gambar eksternal.

## Halaman

- `/` — kolase produk, katalog singkat, perbandingan, bahan, cerita, panduan, FAQ.
- `/shop` — katalog dengan filter Semua/Balm/Sabun.
- `/products/luxury-calendula-tallow-balm`
- `/products/tallow-balm-multifungsi`
- `/products/nourishing-tallow-liquid-soap`
- `/about` — cerita dan nilai brand.
- `/contact` — kanal kontak resmi.
- `/sitemap.xml`, `/robots.txt`, dan custom 404.
- `/brochure.pdf` — brosur asli, tetap tersedia.

## Memperbarui konten

- `src/data/products.ts`: nama, slug, bahan pilihan, manfaat, panduan, FAQ, galeri, BPOM, tautan Shopee, dan sumber informasi.
- `src/data/site.ts`: domain canonical, kontak, navigasi, dan FAQ umum.
- `docs/content-sources.md`: pemetaan dokumen serta konflik informasi yang sengaja tidak dipublikasikan.
- `src/app/globals.css`: token warna, tipografi, dan elemen dasar. Style fitur menggunakan CSS Modules.
- `docs/design/`: acuan visual, dokumentasi aset, dan prompt generasi. `botanicals.md` serta `botanicals.json` mencatat tujuh cutout pelengkap fotografis.

Jangan menambah harga, rating, stok, ukuran, klaim, atau BPOM berdasarkan asumsi. Konfirmasikan varian sumber terlebih dahulu. Foto asli dipertahankan di `public/img/`; hasil optimasi yang digunakan website ada di `public/images/`.

Setelah mengganti nama/copy utama atau cutout produk:

```sh
node scripts/generate-hero-stickers.ts
node scripts/generate-share-images.ts
```

Perbarui juga daftar halaman di script tersebut jika menambah route. Slug yang berubah memerlukan redirect permanen agar tautan lama tetap berguna.

## SEO dan lingkungan deployment

Domain canonical adalah `https://www.tallownara.com`. Setiap halaman memiliki title, description, canonical, Open Graph/Twitter image, dan konten HTML dari server. Structured data memakai Organization, WebSite, dan BreadcrumbList. Tidak ada Offer atau rating buatan.

**Aturan indexing:**

- Vercel production (`VERCEL_ENV=production`): indexable.
- Vercel preview/development: selalu noindex dan robots disallow, meskipun flag lain bernilai true.
- Local dan hosting lain: default noindex. Untuk produksi non-Vercel, set `SITE_INDEXABLE=true` saat **build**.

`.env.example` mendokumentasikan flag ini. Verifikasi `/robots.txt` dan meta robots pada deployment final sebelum submit sitemap ke Search Console. Jangan mengubah robots preview agar skor audit naik; gunakan build lokal yang secara eksplisit meniru konfigurasi produksi.

Aplikasi menggunakan `next/image` WebP, font WOFF2 lokal, dan static generation. CSS route yang kecil di-inline melalui fitur `experimental.inlineCss` Next.js untuk mengurangi request yang menghalangi render. Pengujian route dan navigasi perlu diulang saat memperbarui Next.js atau mengubah opsi tersebut.

## Pengujian

```sh
npm run typecheck
npm run lint
npm test
```

Verifikasi respons HTTP, HTML tanpa ketergantungan JavaScript, canonical, gambar berbagi, JSON-LD, robots, sitemap, brosur, dan 404 terhadap server preview:

```sh
npm run start -- --port 3005
npm run test:routes
```

Jika server memakai port berbeda, set `TEST_URL`. Untuk build dengan indexing produksi, set `EXPECT_INDEXABLE=true` saat menjalankan pemeriksaan route.

Audit Lighthouse membutuhkan instalasi Chrome. Script menjalankan tiga audit mobile per halaman, menyimpan laporan dan median, serta gagal jika target P90/A95/SEO95 atau anggaran JS 200 KiB per route tidak tercapai:

```sh
SITE_INDEXABLE=true npm run build
npm run start -- --port 3005
npm run audit:performance
```

Variabel opsional: `AUDIT_PATHS` (route dipisahkan koma), `AUDIT_RUNS` (default 3), `AUDIT_OUTPUT` (default `docs/qa/lighthouse`). Pengukuran hanya pada localhost/build production; bukan jaminan kecepatan hosting dan bukan data lapangan INP.

Laporan implementasi dan matriks pemeriksaan browser berada di `docs/qa/`. Untuk rilis, deploy commit yang telah diuji melalui pipeline hosting yang digunakan tim, periksa kembali seluruh CTA dan indexing, lalu pantau Core Web Vitals di Search Console ketika data lapangan tersedia. Tidak ada deployment publik yang dilakukan oleh implementasi lokal ini.

## Checkout dan dashboard

Lihat [panduan konfigurasi Supabase, RajaOngkir, dan admin](docs/commerce-setup.md).
