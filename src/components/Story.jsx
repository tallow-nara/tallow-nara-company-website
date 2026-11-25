import Image from "next/image";
import Link from "next/link";
import Botanical from "./Botanical";
import Icon from "./Icon";
import styles from "./Story.module.css";

export default function Story({ full = false }) {
  return (
    <section
      className={`${styles.story} ${full ? styles.full : ""}`}
      aria-labelledby="story-title"
    >
      <div className={`container section ${styles.storyInner}`}>
        <div className={styles.storyPhoto}>
          <div className={styles.tape} />
          <Image
            src="/images/story.webp"
            alt="Dokumentasi kegiatan Tallownara pada acara UMi Youthpreneur 2025"
            width={900}
            height={600}
            sizes="(max-width:700px) 85vw, 42vw"
          />
          <span>Potongan cerita dari perjalanan kami.</span>
          <Botanical name="sprig" className={styles.storyLeaf} />
          <div className={styles.storyTag}>
            <Icon name="heart" size={20} />
            bermula
            <br />
            dari cinta
          </div>
        </div>
        <div className={styles.storyCopy}>
          <span className="eyebrow">CERITA DI BALIK TALLOWNARA</span>
          <h2 id="story-title">
            Lahir dari cinta
            <br />
            seorang <em>ibu.</em>
          </h2>
          <p>
            Semuanya berawal dari seorang ibu yang mencari perawatan untuk kulit
            sensitif buah hatinya.
          </p>
          <p>
            Perjalanan belajar itu membawanya mengenal tallow dan kekayaan bahan
            Nusantara. Dari rasa ingin tahu, tumbuh keinginan untuk menghadirkan
            perawatan yang dekat dengan keseharian keluarga.
          </p>
          {full && (
            <p>
              Melalui Tallownara, kami membawa semangat tersebut ke dalam setiap
              produk: merawat diri, menghargai bahan yang digunakan, dan menjaga
              hubungan dengan alam serta masyarakat di sekitarnya.
            </p>
          )}
          <div className={styles.storyQuote}>
            “Hal-hal baik sering dimulai
            <br />
            dari perhatian yang kecil.”
          </div>
          {!full && (
            <Link className="text-link" href="/about">
              Baca cerita kami
              <Icon name="arrow" size={17} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function BrandValues() {
  const values = [
    {
      number: "01",
      icon: "leaf",
      title: "Berakar di Nusantara",
      text: "Mengenal kembali tallow dan bahan-bahan yang tumbuh dekat dengan keseharian kita.",
    },
    {
      number: "02",
      icon: "heart",
      title: "Dibuat dengan perhatian",
      text: "Semangat produksi dalam jumlah kecil, dengan perhatian pada kebersihan dan ketelitian proses.",
    },
    {
      number: "03",
      icon: "sun",
      title: "Menghargai setiap bagian",
      text: "Pemanfaatan tallow menjadi bagian dari cerita kami dalam menghargai hasil peternakan.",
    },
  ];
  return (
    <section className="container section" aria-labelledby="values-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YANG KAMI BAWA BERSAMA</span>
          <h2 id="values-title">
            Tumbuh dengan <em>nilai yang sederhana.</em>
          </h2>
        </div>
      </div>
      <div className={styles.values}>
        {values.map((v) => (
          <article key={v.number}>
            <div className={styles.valueTop}>
              <span>{v.number}</span>
              <Icon name={v.icon} size={25} />
            </div>
            <h3>{v.title}</h3>
            <p>{v.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
