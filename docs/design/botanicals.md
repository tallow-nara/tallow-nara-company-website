# Aset botanikal realistis — 10 September 2026

Penyempurnaan ini mengikuti referensi visual yang diberikan pemilik: fotografi daun/bunga dengan tekstur alami, disusun sebagai cutout di atas lapisan kertas. Kemasan, logo, informasi produk, dan interaksi hero bertumpuk → terbuka saat hover tetap dipertahankan.

## Aset terpilih

Seluruh aset final disimpan di `public/images/botanicals/` dan digunakan langsung oleh website.

| Berkas | Ukuran | Pemakaian |
| --- | ---: | --- |
| `olive.webp` | 37,5 KiB | Hero, kartu balm multifungsi/sabun, detail, cerita, bahan olive oil |
| `chamomile.webp` | 43,9 KiB | Bunga putih pada hero, panduan, dan banner kontak |
| `calendula.webp` | 38,8 KiB | Kartu dan detail Calendula Balm, eksplorasi bahan |
| `lavender.webp` | 41,8 KiB | Detail sabun dan eksplorasi bahan |
| `rosehip.webp` | 31,2 KiB | Kartu Jojoba & rosehip |
| `coconut.webp` | 30,5 KiB | Kartu minyak kelapa |
| `balm.webp` | 17,2 KiB | Tekstur ilustratif pada kartu balm dan kartu bahan dasar tallow |

Gambar merupakan ilustrasi fotografis generatif untuk dekorasi dan pengenalan bahan, bukan dokumentasi batch, foto hasil pemakaian, atau pengganti foto produk asli. Kemasan/foto sumber produk tetap seperti versi sebelumnya. Ikon navigasi tetap SVG; bintang kecil dipertahankan sebagai aksen scrapbook.

## Metode dan prompt

Dibuat menggunakan **built-in imagegen**, tanpa CLI/API key. Referensi `codex-clipboard-b334cfda-7ee8-449d-916d-2c0e15318a54.png` dipakai untuk gaya, bukan untuk menyalin klaim atau kemasan dalam mockup.

Prompt final lengkap per aset, path sumber hasil generasi, dan path output terpilih tersedia di [botanicals.json](botanicals.json). Berkas sumber asli tetap berada di direktori generated_images Codex. Hasil terpilih diekspor ke project, sehingga build website tidak bergantung pada direktori tersebut.

Pemeriksaan mencakup alpha asli, bentuk tumbuhan, warna, penampilan pada latar sage/peach/cream, dan ukuran file. Kandidat dengan checkerboard opaque tidak dipakai. WebP mempertahankan alpha; hanya ukuran dan encoding yang dioptimalkan menggunakan `scripts/optimize-botanicals.mjs`. Script tersebut membutuhkan file sumber pada path manifest, sedangkan build biasa hanya membutuhkan aset WebP yang sudah ada di repository.

## Integrasi dan performance

`Botanical.jsx` menyajikan gambar dekoratif dengan `alt=""`, `aria-hidden`, dimensi/aspect ratio, `next/image`, dan `pointer-events: none`. Base CSS memakai `:where()` agar posisi absolut dari komponen pemakai selalu berlaku, terlepas dari urutan CSS Modules. Foto tidak mengambil fokus dan tidak menghalangi hover/klik.

Hanya dua aset botanikal unik yang dipakai hero (olive dan chamomile); olive digunakan ulang. Gabungan tiga cutout produk dan kedua aset tersebut sekitar **241 KiB**, di bawah anggaran 250 KiB untuk sumber hero. Aset di bawah layar awal memakai lazy loading. Tidak ada dependency baru atau animasi berulang.

Hasil pengujian pembaruan ini berada di [laporan QA botanikal](../qa/botanicals/README.md).
