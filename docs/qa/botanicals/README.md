# QA pembaruan aset botanikal — 10 September 2026

Pembaruan mengganti ilustrasi bunga/daun/bahan dengan tujuh cutout fotografis dan menambahkan aksen tekstur balm pada kartu produk. Kemasan produk, kontak, copy, SEO, dan interaksi hero dipertahankan. Preview production lokal: http://127.0.0.1:3005/. Belum dideploy.

## Hasil

- Build production dan ESLint lulus.
- `npm test`: 7/7 lulus, termasuk alpha asli seluruh aset botanikal dan anggaran gambar hero.
- Pemeriksaan HTTP/SSR/metadata tujuh halaman, sitemap, robots, brosur, serta 404 lulus.
- [Matriks responsive](responsive.json): 35/35 kombinasi tujuh halaman dan lebar CSS 360, 390, 768, 1024, 1440 px lulus. Tidak ada teks/kontrol keluar horizontal, gambar rusak yang terdeteksi, atau dekorasi yang masuk alur layout saat seharusnya absolut.
- Pengujian visual mobile mencakup hero, kartu produk, bahan, dan detail soap. Foto botanikal tampil dengan transparansi yang bersih di atas warna halaman.
- Hover desktop membuka hero; tiga batas gambar produk tidak berpotongan. Pointer keluar mengembalikan susunan bertumpuk. Dekorasi tidak menerima pointer.
- Kartu Jojoba & rosehip dapat dibuka/ditutup dan menampilkan teks serta tautan produk terkait.
- Tidak ada error console pada pemeriksaan browser terakhir.
- React Doctor memindai 40 file dan melaporkan tiga peringatan yang sama dengan versi sebelumnya (find pada pilihan produk yang dibatasi, iterasi tiga produk, dan array statis di Server Component). Tidak ada perubahan untuk saran yang tidak terkait pembaruan aset. Skor tool tidak tersedia karena pemeriksaan maintainability gagal; hasil tersebut tidak dinyatakan sebagai audit lengkap.

## Lighthouse mobile

Median tiga pengujian production per halaman, total sembilan audit. Sampel mewakili tiga komposisi utama yang berubah. Hasil ini tidak menggantikan audit seluruh route tanggal 9 September; route lain tidak diaudit ulang dengan Lighthouse pada pembaruan ini.

| Halaman | Performance | Accessibility | SEO | LCP | CLS | JS awal |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Beranda | 90 | 100 | 100 | 3,63 s | 0 | 154,7 KiB |
| Katalog | 93 | 100 | 100 | 3,17 s | 0 | 157,1 KiB |
| Detail soap | 93 | 100 | 100 | 3,26 s | 0 | 157,1 KiB |

Data mesin: [lighthouse/summary.json](lighthouse/summary.json).

Semua sampel memenuhi target P90/A95/SEO95 dan JS ≤200 KiB. Sumber hero lengkap berjumlah **246.840 byte / 241,1 KiB**, termasuk tiga kemasan dan dua botanikal unik. Setiap aset botanikal 17–44 KiB, WebP dengan alpha. Gambar di bawah layar awal memakai lazy loading.

LCP lab masih di atas target 2,5 detik. Tidak ada data Core Web Vitals pengunjung nyata, verifikasi zoom 200%, atau pengujian seluruh perangkat fisik pada pembaruan ini. Skor Lighthouse tidak menjamin performa hosting atau peringkat pencarian.

Untuk mengulang audit:

```sh
SITE_INDEXABLE=true npm run build
npm run start -- --port 3005
AUDIT_PATHS=/,/shop,/products/nourishing-tallow-liquid-soap AUDIT_OUTPUT=docs/qa/botanicals/lighthouse npm run audit:performance
```

## Bukti dan pengelolaan

- [Hero mobile](home-mobile.png)
- [Kartu produk mobile](products-mobile.png)
- [Bahan mobile](ingredients-mobile.png)
- [Detail produk mobile](product-mobile.png)
- [Daftar aset, metode, dan prompt](../../design/botanicals.md)
