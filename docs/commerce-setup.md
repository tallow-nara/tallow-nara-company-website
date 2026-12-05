# Menyiapkan checkout Tallownara

## Supabase

1. Gunakan proyek Supabase terpisah untuk pengujian dan produksi. Salin variabel dari `.env.example` ke `.env.local` dan isi URL, publishable key, serta secret key proyek. Isi `RAJAONGKIR_API_KEY` dengan kredensial Shipping Cost API. Di hosting, isi variabel yang sama sebelum build. Simpan kedua secret key di server.
2. Dengan Supabase CLI v3, jalankan `supabase migration up --remote=<project-ref>` dari folder aplikasi untuk proyek yang sesuai. Migrasi membuat katalog awal, bucket `catalog-media` dan `payment-proofs`, serta job `tallownara-release-stock` yang berjalan tiap menit. Pastikan job tercatat di Supabase Cron.
3. Di Authentication, aktifkan registrasi email dan telepon, konfirmasi kedua kanal, custom SMTP produksi, serta Twilio Verify dengan pengirim WhatsApp yang telah disetujui. Ubah template **Confirm signup** untuk menyertakan `{{ .Token }}` sebagai kode OTP enam digit. Gunakan template dua bahasa bila kanal belum memiliki pengaturan bahasa per pengguna. Uji OTP dengan pengguna email dan WhatsApp pada perangkat produksi. Untuk OTP WhatsApp, permintaan ulang memakai pengiriman kembali formulir daftar dengan nomor yang sama.
4. Daftarkan dan verifikasi akun email operator. Tetapkan `role: "admin"` pada **app_metadata** pengguna melalui Supabase Admin API atau SQL Editor dengan hak pengelola. Minta operator masuk kembali agar sesi memperoleh klaim admin. Langkah manual ini hanya diperlukan untuk admin pertama. Untuk menambah anggota tim, buka **Tim admin** di `/admin/team`, masukkan email penerima, dan konfirmasi kata sandi admin yang sedang masuk. Bagikan tautan `/admin/join` kepada penerima. Di sana penerima dapat mendaftar atau masuk dengan email terverifikasi yang sama dan menekan **Terima akses admin**. Undangan berlaku tujuh hari dan dapat dibatalkan sebelum diterima.
5. Di `/admin/settings`, cari lokasi asal, pilih JNT, LION Parcel, atau Wahana dan isi **Alamat self pick up** agar pelanggan dapat mengambil pesanan dengan ongkir Rp0, unggah QRIS merchant, lalu isi rekening transfer. QRIS sebaiknya diunggah sebagai gambar sumber tanpa kompresi atau potongan. Pastikan kode dapat dipindai.
6. Di `/admin/products`, periksa terjemahan dan foto. Masukkan varian, SKU unik, harga, stok fisik, dan berat kirim yang diukur dalam gram. Centang **Aktif untuk dibeli** setelah pesanan uji berhasil. Tanpa konfigurasi Supabase, katalog situs memakai data lokal dan checkout tampil sebagai layanan yang belum tersedia.
7. Uji tarif, pembayaran dan pengiriman di lingkungan pengujian sebelum membuka checkout produksi. Dashboard memulai dari antrean **Menunggu verifikasi**. Cocokkan nominal dengan transaksi masuk, periksa riwayat sebelum meminta bukti ulang, lalu masukkan resi ketika pesanan dikirim. Pembeli memantau semua status lewat **Pesanan Saya**.

Pencarian lokasi dan perhitungan tarif menggunakan API Shipping Cost RajaOngkir metode direct search. Pada pengaturan toko, pilih lokasi asal dari hasil pencarian RajaOngkir dan centang kurir yang didukung akun. Pembeli memilih lokasi tujuan dari hasil pencarian yang sama; berat dihitung dari varian dan jumlah produk. Kunci `RAJAONGKIR_API_KEY` hanya digunakan di server. Perubahan variabel Vercel memerlukan deployment baru sebelum berlaku.

## Verifikasi lokal

Jalankan `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build`. Jalankan aplikasi pada port 3005 lalu gunakan `npm run test:routes` untuk memeriksa rute publik. Untuk pengujian database, gunakan proyek atau instance lokal terpisah dengan kedua migrasi. Jalankan `supabase/tests/order_flow.sql` menggunakan `psql -v ON_ERROR_STOP=1 -f supabase/tests/order_flow.sql` terhadap database tersebut. Skrip pengujian memutar balik perubahan data dalam transaksi.

- [Konfigurasi SMTP Supabase](https://supabase.com/docs/guides/auth/auth-smtp)
- [Template email Supabase](https://supabase.com/docs/guides/auth/auth-email-templates)
- [Twilio Verify WhatsApp](https://www.twilio.com/docs/verify/whatsapp)
- [API tarif domestik RajaOngkir](https://www.rajaongkir.com/docs/shipping-cost/endpoint-rajaongkir-for-search-base/calculate-domestic-cost)
