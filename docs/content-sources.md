# Pemetaan konten Tallownara

Katalog redesign mengikuti tiga produk pada website sebelum redesign. Produk Pure/Signature pada dokumen bisnis dan Original/Lavender pada katalog lama **bukan** nama pengganti otomatis untuk produk saat ini.

## Sumber

| ID | Sumber | Penggunaan |
| --- | --- | --- |
| `current-catalog` | Source website pada commit `00e9bb4`; tautan Shopee dari parent commit | Identitas tiga produk, kategori, nomor BPOM yang sebelumnya ditampilkan, URL listing |
| `brochure` | `../../brochure.pdf`, identik dengan `public/brochure.pdf` | Bahan pilihan Luxury Calendula Balm; kontak |
| `product1-image` | `public/img/products/product1.jpg` | Referensi kemasan hijau, bahan dan manfaat umum, nomor BPOM Calendula |
| `product2-image` | `public/img/products/product2.jpg` | Tallow, **extra virgin olive oil**, vitamin E pada Balm Multifungsi |
| `detail-product-p11` | `../../Detail Product.pdf`, halaman 11 | Bahan pilihan soap, nomor BPOM, pemakaian 2–4 pompa, bilas |
| `catalog-2025-p5` | `../../Green and Beige Modern Simple Minimalist Skincare Product Catalog Booklet.pdf`, halaman 5 | Cocok silang identitas soap, nomor BPOM, cara pemakaian |
| `brand-story` | `../../Detail Product.pdf`, halaman 2, 6–10; ringkasan `../../docs/tallownara_detail_product.md` | Kisah ibu, konteks Nusantara, produksi kecil, pemanfaatan tallow |
| `story-photo` | `public/img/about.jpg` | Dokumentasi asli dari project; tidak membuat foto founder/pelanggan generatif |

## Keputusan editorial

- Nama tampilan dibuat lebih singkat; nama lengkap dari website sebelum redesign disimpan di data produk.
- Tidak ada harga, angka stok, diskon, rating dekoratif, aggregate rating, atau testimoni pada v1.
- BPOM `NA18250118219` ditampilkan untuk Luxury Calendula; `NA18250702788` untuk soap. Tidak memindahkan BPOM ke Balm Multifungsi berdasarkan kesamaan nama dari dokumen lama. Ini adalah nomor yang tercantum pada sumber, bukan klaim verifikasi registri independen pada tanggal redesign.
- Daftar bahan di UI diberi nama **bahan pilihan**, bukan INCI/komposisi lengkap. Label kemasan menjadi rujukan untuk komposisi lengkap.
- Luxury Calendula: bahan pilihan mengikuti brosur (tallow, jojoba/rosehip, calendula, lavender/chamomile/frankincense), bukan formula Signature/Illipe Butter.
- Balm Multifungsi: memilih informasi dari gambar produk website (olive oil); **tidak** menyalin coconut oil dari produk Pure/Original pada dokumen berbeda.
- Soap: hanya bahan yang konsisten pada sumber. Klaim bebas minyak kelapa sawit di website lama tidak dipakai karena katalog menyebut `Elaeis Guineensis Oil`.
- Menghapus klaim penyembuhan, hasil instan, klaim diuji klinis yang tidak berdasar, klaim keselamatan untuk semua usia/kondisi, angka penjualan lama, dan timeline tahun 2015–2018 yang tidak disokong dokumen sumber.
- Tidak menampilkan ukuran varian pada v1; pastikan pemetaan SKU/ukuran dikonfirmasi sebelum menambah pemilih ukuran.
- Penggunaan balm disederhanakan menjadi kulit bersih, ambil secukupnya dengan tangan bersih, ratakan sesuai petunjuk kemasan. Tidak memindahkan instruksi pengobatan eksim dari dokumen lama.
- Nomor WhatsApp, email, akun Instagram, dan pemakaian ulang tiga tautan Shopee telah dikonfirmasi pemilik pada percakapan implementasi.
- Lokasi hanya Cibinong/Bogor. Alamat jalan dan jam buka lama saling berbeda, sehingga tidak ditampilkan. Tautan Google Maps menunjukkan area, bukan pin kantor yang belum diverifikasi.

## Pengelolaan

Ubah `src/data/products.js` untuk katalog, `src/data/site.js` untuk kontak dan FAQ umum. Simpan sumber untuk perubahan bahan/claim. Sesudah perubahan, jalankan `npm test`, `npm run lint`, `npm run build`, dan pemeriksaan route. Perubahan halaman/nama perlu regenerasi gambar berbagi dengan `node scripts/generate-share-images.mjs`.

Dokumen rencana checkout dan stack commerce tetap tersedia sebagai rencana terpisah; redesign ini tidak mengimplementasikan transaksi internal.
