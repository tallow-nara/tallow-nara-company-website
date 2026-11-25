# Hasil implementasi dan QA Tallownara

Pembaruan terbaru: [aset botanikal realistis dan hasil QA 10 September 2026](botanicals/README.md). Angka di bawah adalah laporan redesign awal tanggal 9 September.

Tanggal: 9 September 2026. Lingkungan: build production Next.js 16.3.4, Node.js 26.4, localhost port 3005, indexing produksi diaktifkan saat build. **Belum ada deployment publik.**

## Cakupan yang selesai

Tujuh halaman: beranda, katalog, cerita, kontak, dan tiga detail produk statis. Seluruh URL lama dipertahankan. Data produk/kontak terpusat, CTA WhatsApp per produk dan tiga listing Shopee, brosur asli, metadata unik, sitemap, robots per lingkungan, Organization/WebSite/BreadcrumbList, serta custom 404 tersedia.

Visual scrapbook memakai foto cutout, kertas, SVG lokal, Fraunces dan Nunito Sans lokal. Kemasan hero **bertumpuk secara default**, terbuka saat mouse masuk, dan kembali saat mouse keluar. Tombol memungkinkan pengguna sentuh/keyboard membuka dan menyusun ulang kemasan. Tidak ada pergeseran tinggi halaman saat animasi.

## Lighthouse mobile

Median tiga pengujian berurutan per halaman (21 audit), Chrome 152 headless, Lighthouse 13, viewport 412 × 823, simulasi jaringan mobile dan perlambatan CPU 4×. Jalankan ulang dengan `npm run audit:performance`. Ringkasan angka disimpan di [lighthouse/summary.json](lighthouse/summary.json).

| Halaman | Performance | Accessibility | SEO | LCP | CLS | TBT | JS transfer awal |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Beranda | 92 | 100 | 100 | 3.35 s | 0 | 26 ms | 165.8 KiB |
| Produk | 95 | 100 | 100 | 2.95 s | 0 | 21 ms | 167.8 KiB |
| Cerita Kami | 96 | 100 | 100 | 2.74 s | 0 | 26 ms | 154.9 KiB |
| Kontak | 99 | 100 | 100 | 2.11 s | 0 | 41 ms | 149.1 KiB |
| Detail Calendula | 93 | 100 | 100 | 3.18 s | 0 | 22 ms | 167.8 KiB |
| Detail Multifungsi | 93 | 100 | 100 | 3.18 s | 0 | 24 ms | 167.8 KiB |
| Detail Soap | 94 | 100 | 100 | 3.11 s | 0 | 24 ms | 167.8 KiB |

Semua halaman memenuhi target skor P≥90, A≥95, SEO≥95 dan JS awal ≤200 KiB. Angka JS adalah total transfer terkompresi request Script yang dicatat Lighthouse, termasuk runtime framework; bukan ukuran source mentah.

Baseline beranda sebelum redesign: satu audit P61, A90, SEO100, LCP 10,3 detik. Baseline bukan median tiga pengujian sehingga perbandingan ini bersifat indikatif.

**Target LCP 2,5 detik belum tercapai pada sebagian besar simulasi lab**; median beranda 3,35 detik. Skor Performance yang lolos tidak menyatakan seluruh Core Web Vitals sudah lolos. Tidak ada data INP atau persentil ke-75 pengunjung nyata; TBT di atas bukan pengganti INP. Kecepatan hosting, cache CDN, koneksi, dan perangkat pengguna perlu diukur setelah deployment.

## Pemeriksaan otomatis

- `SITE_INDEXABLE=true npm run build`: lulus, seluruh halaman publik diprerender.
- `npm run lint`: lulus tanpa error.
- `npm test`: 6/6 lulus (identitas katalog/slug, listing dan WhatsApp, aset/sumber/BPOM, indexing preview, transparansi/anggaran gambar, dimensi gambar berbagi).
- `EXPECT_INDEXABLE=true npm run test:routes`: seluruh tujuh route lulus; title unik dengan nama brand, description, canonical, OG, satu H1, JSON-LD, HTML utama, sitemap, robots, brosur, dan dua URL tidak dikenal menghasilkan 404.
- Konfigurasi preview noindex juga diperiksa pada build sebelumnya; unit test memastikan Vercel preview tidak menjadi indexable karena flag produksi yang terbawa.
- `npm audit --audit-level=low`: 0 vulnerabilities pada dependency terpasang.
- `git diff --check`: lulus.

Cutout katalog masing-masing di bawah 120 KiB dan mempunyai alpha asli. Gabungan tiga aset hero sekitar 160 KiB, di bawah anggaran 250 KiB. Gambar hero memakai outline yang sudah digabung ke aset, sehingga browser tidak menghitung beberapa filter bayangan bertingkat. Gambar berukuran responsif, font lokal, lazy loading di bawah layar awal, dan JS hanya pada interaksi.

## Pemeriksaan browser

Matriks [responsive.json](responsive.json) mencatat tujuh halaman × lebar CSS **360, 390, 768, 1024, 1440 px**. Seluruh 35 kasus memiliki `scrollWidth === innerWidth`; tidak ditemukan heading, paragraf, tautan, tombol, atau select terlihat yang melewati batas horizontal layar. Ukuran ini dibaca kembali dari DOM, bukan hanya ukuran jendela yang diminta.

| Alur | Hasil |
| --- | --- |
| Hero default → hover → pointer keluar | Kemasan bertumpuk, membuka, lalu kembali; teruji desktop |
| Hero terbuka mobile/tablet/desktop | Batas tiga gambar tidak berpotongan dan tidak keluar viewport pada 360, 768, 1440 px |
| Tombol Jelajahi kemasan / Susun kembali | Enter membuka/menutup; aria-pressed mengikuti status |
| Menu mobile | Bisa dibuka, navigasi tersedia, Escape menutup dan mengembalikan fokus |
| Filter katalog | Sabun menghasilkan satu produk dan tautan membuka detail soap |
| Perbandingan mobile | Selector mengganti produk beserta barisnya; pilihan produk sama dinonaktifkan; baris kiri/kanan sejajar |
| Eksplorasi bahan | Kartu Calendula membuka penjelasan dan tautan produk terkait |
| Panduan | Memilih Soap mengganti gambar dan langkah pemakaian |
| FAQ | Pertanyaan membuka jawaban melalui disclosure native |
| Galeri | Thumbnail mengganti gambar, lightbox terbuka, tombol tutup/Escape bekerja, scroll dikembalikan dan fokus kembali ke tombol pembuka |
| Kontak | URL WhatsApp memuat nama produk yang sesuai; URL Shopee cocok dengan listing sumber; tidak mengirim pesan atau melakukan transaksi |
| Console | Tidak ada error pada tujuh halaman, lihat [browser-console.json](browser-console.json) |

Kontrol utama menu, filter, selector, galeri, FAQ, dan CTA mobile disediakan dengan area sentuh minimal 44 px. Focus ring terlihat dan native disclosure/selector digunakan. Tidak ada rating atau testimonial dekoratif, link placeholder, form kontak tanpa backend, embed peta, atau autoplay.

## Batas verifikasi dan tindak lanjut rilis

- Zoom native browser 200% belum dapat dikonfirmasi melalui kontrol browser yang tersedia. Matriks reflow lebar CSS di atas lulus; jangan menyebutnya sebagai pengujian zoom 200%.
- Reduced motion telah ditangani pada CSS global dan guard gerak pointer, tetapi pengaturan OS/perangkat fisik belum diuji secara langsung.
- Tidak ada pengujian screen reader penuh, seluruh browser/perangkat fisik, atau klaim kepatuhan WCAG menyeluruh hanya berdasarkan skor Lighthouse.
- React Doctor tidak mengembalikan skor karena tahap maintainability tool gagal; pemindaian melaporkan tiga saran optimasi ringan. Build, ESLint, route test, browser, dan Lighthouse dipakai sebagai hasil verifikasi yang selesai.
- Sebelum rilis, periksa UI dengan zoom 200%, reduced motion aktif, dan perangkat mobile fisik. Setelah deploy, periksa canonical, status robots, sitemap, CTA marketplace, dan submit sitemap di Search Console. Pantau Core Web Vitals ketika data lapangan tersedia.

## Bukti visual

- [Beranda mobile](screenshots/home-mobile.jpg)
- [Beranda mobile seluruh halaman](screenshots/home-mobile-full.jpg)
- [Detail produk mobile](screenshots/product-mobile.jpg)
- [Acuan desain dan sumber aset](../design/README.md)
- [Pemetaan sumber informasi produk](../content-sources.md)
