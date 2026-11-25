# Acuan visual dan aset

## Arah

Scrapbook hangat Nusantara: cream `#faf7ee`, ink `#293f32`, sage `#c8d4ac`, peach `#efc3ac`, butter `#f2d574`, lavender `#ded8e9`. Fraunces untuk judul/aksen, Nunito Sans untuk teks. Lihat `design-reference.webp` untuk moodboard desktop beranda, mobile beranda, dan detail produk. Mockup ini merupakan **acuan visual**; teks, klaim, produk, serta navigasi pada mockup tidak menjadi sumber informasi produk.

Komposisi final dibuat dari HTML/CSS/SVG dan foto terpisah, bukan gambar mockup yang dijadikan halaman. Kemasan pada hero bertumpuk secara default dan terpisah saat pointer masuk. Tombol “Jelajahi kemasan” membuka susunan untuk sentuhan/keyboard; “Susun kembali” mengembalikannya. Posisi terbuka menyesuaikan desktop, tablet, dan mobile, tanpa mengubah tinggi halaman. Gerak pointer terbatas pada perangkat fine-pointer. Reduced motion menonaktifkan tilt dan transisi dekoratif. Tidak ada video, autoplay carousel, atau loop animasi.

## Aset final

| Aset | Pemakaian | Sumber |
| --- | --- | --- |
| `public/images/calendula.webp` | Katalog, detail, panduan | Imagegen, referensi `public/img/products/product1.jpg`; mask ekspor membersihkan hasil latar opaque |
| `public/images/multifungsi.webp` | Katalog, detail, panduan | Imagegen, referensi `../../product/Mockup Jar 30ml.png` |
| `public/images/soap.webp` | Katalog, detail, panduan | Imagegen, referensi `../../product/Bottle Mockup 250ml.png` |
| `public/images/hero-*.webp` | Hero | Turunan cutout dengan outline cream yang sudah digabung ke gambar oleh `scripts/generate-hero-stickers.mjs`; menghindari filter bayangan bertingkat saat render |
| `public/images/*-detail.webp` | Galeri detail | Foto/materi website asli, hanya diubah ukuran dan format |
| `public/images/story.webp` | Beranda dan cerita | Foto asli project `public/img/about.jpg` |
| `public/images/og/*.jpg` | Tujuh preview berbagi unik | Komposisi grafis deterministik dari `scripts/generate-share-images.mjs` |
| `src/components/Doodle.jsx` | Aksen bintang scrapbook | SVG lokal dekoratif |
| `public/images/botanicals/*.webp` | Bunga, daun, bahan, dan tekstur balm | Cutout fotografis dari built-in imagegen; lihat [dokumentasi botanikal](botanicals.md) |

Seluruh aset yang dipakai website tersedia di repository. Sumber gambar asli dipertahankan. Cutout generatif merupakan materi promosi yang direkonstruksi; foto asli tetap tersedia sebagai gambar galeri kedua. Jangan mengambil angka ukuran atau teks kecil hasil generasi sebagai data produk.

## Metode dan prompt

Aset dibuat dengan **built-in imagegen**, tanpa CLI/API key. Setiap prompt merujuk pada file gambar lokal yang telah ditinjau.

### Calendula

> Use case: background-extraction. Edit target: the supplied Tallownara promotional image. Extract ONLY the amber glass tallow balm jar with its black ribbed lid and green/cream Tallownara printed label from the right side. Remove all surrounding marketing text, wooden pedestal, leaves, logos outside the jar and background. Preserve the jar shape, proportions, lid, label design, printed lettering and colors exactly. Straight front/three-quarter product view as in reference, full jar entirely visible with a small clear margin, centered. Photorealistic high-quality product cutout on a genuinely transparent alpha background. No new props, no drawn shadow, no sticker border, no checkerboard. This is a website product asset.

Hasil generasi awal menyertakan pola checkerboard opaque. Dua percobaan ulang tidak dipakai; hasil awal dipertahankan dan dibersihkan dengan mask siluet saat ekspor transparan. Semua piksel kemasan pada aset terpilih dipertahankan saat masking.

### Multifungsi

> Use case: background-extraction. Edit target: supplied Tallownara amber jar mockup. Extract only the complete amber glass jar with black lid and cream/gold Tallownara Tallow Balm label. Preserve all packaging typography, printed illustrations, dimensions, shape and label colors exactly. Remove the grey tabletop and all background. Center the full jar with a small clear margin, front view matching the reference. Photorealistic product cutout with genuinely transparent alpha background. No extra props, no sticker border, no checkerboard, no cast background shadow.

### Soap

> Use case: background-extraction. Edit target: supplied Tallownara pump bottle mockup. Extract ONLY the complete amber bottle, black pump and sage green Nourishing Tallow Soap label. Preserve bottle proportions and exact printed label, Tallownara logo and lettering. Remove the white background and every floating speck. Full bottle visible, centered, tight framing with small transparent margin. Photorealistic high-quality cutout on genuinely transparent alpha background. No extra props, no sticker border, no checkerboard, no large empty canvas.

## Font

Font WOFF2 Latin disimpan lokal dan dimuat melalui `next/font/local`. Lisensi OFL disimpan di `src/assets/fonts`. Font tidak melakukan request ke Google saat build ataupun saat pengguna membuka website.

Font variable dibatasi pada sumbu bobot yang digunakan: Fraunces normal 500–700, italic 500–600, dan Nunito Sans 400–800. Ketiga berkas total sekitar 87 KiB. Seluruh cutout hero total sekitar 160 KiB sebelum optimasi responsif `next/image`.

## Penyempurnaan aset 10 September 2026

Bunga dan daun kartun diganti dengan cutout fotografis, termasuk eksplorasi bahan, kartu produk, detail, cerita, panduan, dan banner kontak. Dokumentasi lengkap, lokasi aset, prompt, dan metode tersedia di [botanicals.md](botanicals.md).
