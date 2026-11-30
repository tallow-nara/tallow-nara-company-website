import type { Product } from "../lib/commerce/types";

// This is a showcase catalogue, not an inventory or checkout database.
// Provenance and deliberately withheld claims: docs/content-sources.md.
export const products = [
  {
    id: "calendula",
    slug: "luxury-calendula-tallow-balm",
    name: "Luxury Calendula Tallow Balm",
    shortName: "Calendula Balm",
    fullName:
      "NEW FORMULA Luxury Grassfed Beef Tallow Balm with Calendula Herbs",
    category: "Balm",
    color: "sage",
    label: "Sentuhan botanikal",
    description:
      "Perawatan lembut dengan tallow dan calendula untuk membantu menjaga kelembapan kulit yang terasa kering.",
    story:
      "Momen kecil untuk merawat diri. Perpaduan tallow, minyak botanikal, dan calendula menghadirkan balm untuk menemani rutinitas kelembapan kulitmu.",
    character: "Balm dengan perpaduan botanikal",
    use: "Melembapkan area kulit yang kering",
    ingredients: [
      "Tallow",
      "Jojoba & rosehip oil",
      "Calendula",
      "Lavender, chamomile & frankincense",
    ],
    ingredientIds: ["tallow", "calendula", "jojoba", "lavender"],
    bpom: "NA18250118219",
    benefits: [
      "Membantu menjaga kelembapan kulit",
      "Perpaduan tallow dan minyak botanikal",
      "Praktis untuk rutinitas perawatan harian",
    ],
    image: "/images/calendula.webp",
    imageAlt:
      "Jar amber Luxury Calendula Tallow Balm dengan tutup hitam dan label hijau Tallownara",
    gallery: [
      {
        src: "/images/calendula.webp",
        alt: "Kemasan Luxury Calendula Tallow Balm Tallownara",
        type: "cutout",
      },
      {
        src: "/images/calendula-detail.webp",
        alt: "Materi produk Luxury Calendula Tallow Balm dengan kemasan dan informasi bahan",
        type: "photo",
      },
    ],
    steps: [
      {
        title: "Mulai dengan kulit bersih",
        text: "Bersihkan dan keringkan area yang ingin dirawat.",
      },
      {
        title: "Ambil sedikit balm",
        text: "Gunakan tangan bersih untuk mengambil balm secukupnya.",
      },
      {
        title: "Ratakan dengan lembut",
        text: "Oleskan tipis pada area kulit yang terasa kering. Ikuti petunjuk pada kemasan.",
      },
    ],
    faqs: [
      {
        question: "Apa yang khas dari Calendula Balm?",
        answer:
          "Brosur Tallownara memperkenalkan perpaduan tallow dengan calendula, jojoba dan rosehip oil, serta lavender, chamomile, dan frankincense. Periksa label kemasan untuk komposisi lengkap varian yang Anda pilih.",
      },
      {
        question: "Apakah balm ini perlu dibilas?",
        answer:
          "Balm digunakan sebagai pelembap pada kulit dan tidak perlu dibilas setelah dioleskan. Gunakan mengikuti petunjuk kemasan.",
      },
    ],
    shopee:
      "https://shopee.co.id/NEW-FORMULA-Luxury-Grassfed-Beef-Tallow-Balm-with-Calendula-Herbs-i.40064382.20985911016",
    sources: ["current-catalog", "brochure", "product1-image"],
  },
  {
    id: "multifungsi",
    slug: "tallow-balm-multifungsi",
    name: "Tallow Balm Multifungsi",
    shortName: "Multifungsi Balm",
    fullName: "Tallow Balm Multifungsi Pelembab Alami Grass Fed",
    category: "Balm",
    color: "peach",
    label: "Satu balm, banyak peran",
    description:
      "Balm berbasis tallow untuk menemani perawatan wajah, tangan, dan area kulit yang membutuhkan kelembapan.",
    story:
      "Untuk tangan yang sibuk dan momen istirahat yang singkat. Satu balm yang praktis menemani perawatan area kulit kering sehari-hari.",
    character: "Balm untuk beragam area kulit",
    use: "Perawatan wajah, tangan, dan area kering",
    ingredients: ["Tallow", "Extra virgin olive oil", "Vitamin E"],
    ingredientIds: ["tallow", "olive", "vitamin-e"],
    bpom: null,
    benefits: [
      "Membantu melembapkan area kulit kering",
      "Dapat digunakan pada berbagai area kulit",
      "Perawatan sederhana untuk keseharian",
    ],
    image: "/images/multifungsi.webp",
    imageAlt:
      "Jar amber Tallow Balm Multifungsi dengan tutup hitam dan label krem keemasan Tallownara",
    gallery: [
      {
        src: "/images/multifungsi.webp",
        alt: "Kemasan Tallow Balm Multifungsi Tallownara",
        type: "cutout",
      },
      {
        src: "/images/multifungsi-detail.webp",
        alt: "Materi Tallow Balm Multifungsi dengan tallow, olive oil, dan vitamin E",
        type: "photo",
      },
    ],
    steps: [
      {
        title: "Pilih area yang ingin dirawat",
        text: "Gunakan pada kulit yang bersih, seperti tangan atau area kulit yang terasa kering.",
      },
      {
        title: "Ambil secukupnya",
        text: "Ambil sedikit balm menggunakan tangan yang bersih.",
      },
      {
        title: "Oleskan perlahan",
        text: "Ratakan tipis dengan lembut. Sesuaikan pemakaian dengan petunjuk pada kemasan.",
      },
    ],
    faqs: [
      {
        question: "Apa arti multifungsi?",
        answer:
          "Balm ini ditujukan untuk perawatan beragam area kulit, seperti wajah, tangan, dan bagian tubuh yang terasa kering. Ikuti petunjuk penggunaan pada kemasan.",
      },
      {
        question: "Bahan apa yang ditampilkan pada produk ini?",
        answer:
          "Materi produk yang tampil di website menyebut tallow, extra virgin olive oil, dan vitamin E. Untuk komposisi lengkap serta pilihan varian, hubungi tim Tallownara.",
      },
    ],
    shopee:
      "https://shopee.co.id/Tallow-Balm-Multifungsi-Pelembab-Alami-Grass-Fed-i.40064382.18585542253",
    sources: ["current-catalog", "product2-image"],
  },
  {
    id: "soap",
    slug: "nourishing-tallow-liquid-soap",
    name: "Nourishing Tallow Liquid Soap",
    shortName: "Nourishing Soap",
    fullName: "Nourishing Tallow Liquid Soap, Sabun Tallow Kastil Alami",
    category: "Sabun",
    color: "butter",
    label: "Awali dengan lembut",
    description:
      "Sabun cair berbasis tallow untuk membersihkan kulit. Langkah pertama yang sederhana dalam rutinitas perawatanmu.",
    story:
      "Dari rutinitas mandi menjadi waktu untuk diri sendiri. Sabun cair Tallownara memadukan tallow dengan minyak kelapa, vanilla, dan lavender.",
    character: "Sabun cair yang perlu dibilas",
    use: "Membersihkan kulit kepala dan tubuh",
    ingredients: ["Tallow", "Minyak kelapa", "Vanilla", "Lavender"],
    ingredientIds: ["tallow", "coconut", "lavender"],
    bpom: "NA18250702788",
    benefits: [
      "Membersihkan kulit dengan lembut",
      "Praktis digunakan dengan kemasan pump",
      "Untuk rutinitas membersihkan tubuh",
    ],
    image: "/images/soap.webp",
    imageAlt:
      "Botol amber Nourishing Tallow Liquid Soap dengan pump hitam dan label sage Tallownara",
    gallery: [
      {
        src: "/images/soap.webp",
        alt: "Kemasan pump Nourishing Tallow Liquid Soap Tallownara",
        type: "cutout",
      },
      {
        src: "/images/soap-detail.webp",
        alt: "Foto dan materi produk Nourishing Tallow Liquid Soap Tallownara",
        type: "photo",
      },
    ],
    steps: [
      {
        title: "Pompa & busakan",
        text: "Pompa 2–4 kali, lalu busakan sabun di tangan.",
      },
      {
        title: "Pijat dengan lembut",
        text: "Ratakan pada kulit kepala dan tubuh yang sudah dibasahi.",
      },
      {
        title: "Bilas hingga bersih",
        text: "Bilas dengan air sampai bersih. Ikuti petunjuk pemakaian pada kemasan.",
      },
    ],
    faqs: [
      {
        question: "Apa bedanya dengan tallow balm?",
        answer:
          "Nourishing Tallow Liquid Soap digunakan untuk membersihkan kulit dan perlu dibilas. Tallow balm digunakan sebagai pelembap setelah kulit dibersihkan.",
      },
      {
        question: "Bagaimana cara memakainya?",
        answer:
          "Pompa 2–4 kali, busakan di tangan, pijat lembut pada kulit kepala dan tubuh yang basah, lalu bilas hingga bersih.",
      },
    ],
    shopee:
      "https://shopee.co.id/Nourishing-Tallow-Liquid-Soap-Sabun-Tallow-Kastil-Alami-i.40064382.56603458067",
    sources: ["current-catalog", "detail-product-p11", "catalog-2025-p5"],
  },
] satisfies Product[];

export const ingredients = [
  {
    id: "tallow",
    name: "Tallow",
    note: "Bahan dasar kami",
    icon: "tallow",
    color: "butter",
    description:
      "Lemak sapi yang dimurnikan, menjadi dasar rangkaian balm dan sabun Tallownara. Kisah bahan ini berakar pada peternakan Nusantara.",
  },
  {
    id: "calendula",
    name: "Calendula",
    note: "Sentuhan botanikal",
    icon: "calendula",
    color: "peach",
    description:
      "Bunga calendula melengkapi perpaduan bahan botanikal pada Luxury Calendula Tallow Balm.",
  },
  {
    id: "jojoba",
    name: "Jojoba & rosehip",
    note: "Minyak botanikal",
    icon: "rosehip",
    color: "sage",
    description:
      "Dua minyak botanikal yang disebut dalam brosur Luxury Calendula Balm, melengkapi formula berbasis tallow.",
  },
  {
    id: "olive",
    name: "Olive oil",
    note: "Kebaikan dalam balm",
    icon: "olive",
    color: "sage",
    description:
      "Extra virgin olive oil tampil bersama tallow dan vitamin E pada materi produk Tallow Balm Multifungsi.",
  },
  {
    id: "lavender",
    name: "Lavender",
    note: "Aroma dari tumbuhan",
    icon: "lavender",
    color: "lavender",
    description:
      "Lavender hadir dalam materi Luxury Calendula Balm dan Nourishing Soap. Setiap varian memiliki perpaduan bahan tersendiri.",
  },
  {
    id: "coconut",
    name: "Minyak kelapa",
    note: "Pelengkap sabun",
    icon: "coconut",
    color: "butter",
    description:
      "Minyak kelapa melengkapi tallow dalam Nourishing Soap. Dokumen brand mengangkat Sumatera sebagai salah satu sumber bahan kelapanya.",
  },
] as const;

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export const comparisonRows = [
  { label: "Bentuk produk", field: "category" },
  { label: "Karakter", field: "character" },
  { label: "Untuk rutinitas", field: "use" },
  { label: "Bahan pilihan", field: "ingredients" },
] as const;
