export const site = {
  name: "Tallownara",
  url: "https://www.tallownara.com",
  description:
    "Kenali tallow balm dan sabun Tallownara. Perawatan berbasis tallow Nusantara untuk membantu menjaga kelembapan kulit keluarga.",
  phone: "+62 815-819-2911",
  whatsapp: "628158192911",
  email: "hello@tallownara.com",
  instagram: "https://www.instagram.com/tallownara/",
  location: "Cibinong, Bogor, Jawa Barat",
  maps: "https://www.google.com/maps/search/?api=1&query=Cibinong%2C%20Bogor",
};

export function whatsappUrl(productName?: string) {
  const message = productName
    ? `Halo Tallownara, saya ingin tahu lebih lanjut tentang ${productName}. Boleh dibantu untuk informasi produk dan pemesanannya?`
    : "Halo Tallownara, saya ingin mengenal produk dan cara pemesanannya. Boleh dibantu?";
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

// Preview deployments must never be indexed, even when SITE_INDEXABLE is set.
export function isIndexable(env: Readonly<Record<string, string | undefined>> = process.env) {
  if (env.VERCEL_ENV && env.VERCEL_ENV !== "production") return false;
  return env.VERCEL_ENV === "production" || env.SITE_INDEXABLE === "true";
}

export const navigation = [
  { href: "/", label: "Beranda" },
  { href: "/shop", label: "Produk" },
  { href: "/about", label: "Cerita Kami" },
  { href: "/contact", label: "Hubungi Kami" },
];

export const generalFaqs = [
  {
    question: "Apa itu tallow?",
    answer:
      "Tallow adalah lemak sapi yang dimurnikan. Dalam rangkaian Tallownara, tallow digunakan sebagai bahan dasar balm pelembap dan sabun. Setiap varian memiliki perpaduan bahan yang berbeda.",
  },
  {
    question: "Apa bedanya balm dan sabun Tallownara?",
    answer:
      "Balm digunakan sebagai pelembap yang dibiarkan pada kulit. Nourishing Tallow Liquid Soap digunakan untuk membersihkan dan perlu dibilas. Keduanya punya peran berbeda dalam rutinitas perawatan.",
  },
  {
    question: "Bagaimana memilih produk untuk keluarga?",
    answer:
      "Mulailah dari kebutuhan pemakaian dan periksa bahan tiap varian. Untuk pemakaian pada bayi atau kondisi kulit tertentu, konsultasikan kecocokannya dengan tenaga kesehatan. Tim Tallownara dapat membantu menjelaskan informasi pada kemasan.",
  },
  {
    question: "Di mana saya bisa membeli produknya?",
    answer:
      "Buka halaman produk dan pilih varian yang tersedia untuk menambahkannya ke keranjang. Anda juga bisa melihat pilihan di Shopee atau menghubungi kami melalui WhatsApp.",
  },
  {
    question: "Di mana saya bisa melihat harga?",
    answer:
      "Harga varian yang dapat dibeli langsung ditampilkan di halaman produk. Periksa total dan ongkir di checkout sebelum membayar.",
  },
];
