import type { Locale } from "../lib/commerce/types";
import Image from "next/image";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { localPath } from "../lib/commerce/ui";
import Botanical from "./Botanical";
import Icon from "./Icon";
import styles from "./Story.module.css";

export default function Story({ full = false, locale = "id" }: { full?: boolean; locale?: Locale }) {
  const en = locale === "en";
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
            alt={en ? "Tallownara at UMi Youthpreneur 2025" : "Dokumentasi kegiatan Tallownara pada acara UMi Youthpreneur 2025"}
            width={900}
            height={600}
            sizes="(max-width:700px) 85vw, 42vw"
          />
          <span>{en ? "A moment from our journey." : "Potongan cerita dari perjalanan kami."}</span>
          <Botanical name="sprig" className={styles.storyLeaf} />
          <div className={styles.storyTag}>
            <Icon name="heart" size={20} />
            {en ? "made" : "bermula"}
            <br />
            {en ? "with love" : "dari cinta"}
          </div>
        </div>
        <div className={styles.storyCopy}>
          <span className="eyebrow">{en ? "THE STORY BEHIND TALLOWNARA" : "CERITA DI BALIK TALLOWNARA"}</span>
          <h2 id="story-title">
            {en ? "Born from a" : "Lahir dari cinta"}
            <br />
            {en ? "" : "seorang "}<em>{en ? "mother’s love." : "ibu."}</em>
          </h2>
          <p>
            {en ? "It began with a mother looking for skincare for her child’s sensitive skin." :
              "Semuanya berawal dari seorang ibu yang mencari perawatan untuk kulit sensitif buah hatinya."}
          </p>
          <p>
            {en ? "That search led her to tallow and ingredients from across Indonesia. What started with curiosity grew into a wish to make skincare for everyday family routines." :
              "Perjalanan belajar itu membawanya mengenal tallow dan kekayaan bahan Nusantara. Dari rasa ingin tahu, tumbuh keinginan untuk menghadirkan perawatan yang dekat dengan keseharian keluarga."}
          </p>
          {full && (
            <p>
              {en ? "Through Tallownara, we bring that spirit to each product by caring for ourselves, valuing our ingredients, and staying connected to nature and the people around us." :
                "Melalui Tallownara, kami membawa semangat tersebut ke dalam setiap produk: merawat diri, menghargai bahan yang digunakan, dan menjaga hubungan dengan alam serta masyarakat di sekitarnya."}
            </p>
          )}
          <div className={styles.storyQuote}>
            {en ? "“Good things often begin" : "“Hal-hal baik sering dimulai"}
            <br />
            {en ? "with a little care.”" : "dari perhatian yang kecil.”"}
          </div>
          {!full && (
            <Link className="text-link" href={localPath(locale, "/about")}>
              {en ? "Read our story" : "Baca cerita kami"}
              <Icon name="arrow" size={17} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function BrandValues({ locale = "id" }: { locale?: Locale }) {
  const en = locale === "en";
  const values = [
    {
      number: "01",
      icon: "leaf" as const,
      title: en ? "Rooted in Indonesia" : "Berakar di Nusantara",
      text: en ? "Rediscovering tallow and ingredients close to home." : "Mengenal kembali tallow dan bahan-bahan yang tumbuh dekat dengan keseharian kita.",
    },
    {
      number: "02",
      icon: "heart" as const,
      title: en ? "Made with care" : "Dibuat dengan perhatian",
      text: en ? "Made in small batches with care and attention to cleanliness." : "Semangat produksi dalam jumlah kecil, dengan perhatian pada kebersihan dan ketelitian proses.",
    },
    {
      number: "03",
      icon: "sun" as const,
      title: en ? "Making use of every part" : "Menghargai setiap bagian",
      text: en ? "Using tallow is part of how we value what livestock farming provides." : "Pemanfaatan tallow menjadi bagian dari cerita kami dalam menghargai hasil peternakan.",
    },
  ];
  return (
    <section className="container section" aria-labelledby="values-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{en ? "WHAT WE VALUE" : "YANG KAMI BAWA BERSAMA"}</span>
          <h2 id="values-title">
            {en ? "Guided by " : "Tumbuh dengan "}<em>{en ? "simple values." : "nilai yang sederhana."}</em>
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
