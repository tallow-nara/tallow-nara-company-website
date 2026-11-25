import Image from "next/image";
import Link from "next/link";
import Icon from "./Icon";
import Doodle from "./Doodle";
import Botanical from "./Botanical";
import CollageMotion from "./CollageMotion";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <span className="eyebrow">DARI NUSANTARA, DENGAN CINTA</span>
          <h1 id="hero-title">
            Kebaikan kecil,
            <br />
            untuk kulit
            <br />
            <em>keluarga.</em>
          </h1>
          <p>
            Perawatan berbasis tallow Nusantara.
            <br className={styles.desktopBreak} /> Untuk menemani momen merawat
            diri
            <br className={styles.desktopBreak} /> dan orang-orang yang kamu
            sayangi.
          </p>
          <div className={`actions ${styles.heroActions}`}>
            <Link href="/shop" className="button">
              Jelajahi Produk
              <Icon name="arrow" size={17} />
            </Link>
            <Link href="/about" className="text-link">
              Kenali Cerita Kami
              <Icon name="diagonal" size={15} />
            </Link>
          </div>
          <div className={styles.smallNote}>
            <Icon name="heart" size={15} />
            <span>Perawatan kecil. Cinta yang besar.</span>
          </div>
        </div>
        <CollageMotion className={styles.collage}>
          <div className={styles.sagePaper} />
          <div className={styles.yellowPaper} />
          <div className={styles.peachPaper} />
          <Botanical
            name="sprig"
            className={styles.branch}
            sizes="(max-width:700px) 125px, 200px"
            eager
          />
          <Botanical
            name="sprig"
            className={styles.branchFoot}
            sizes="(max-width:700px) 110px, 160px"
            eager
          />
          <Botanical
            name="flower"
            className={styles.flower}
            sizes="(max-width:700px) 95px, 125px"
            eager
          />
          <Doodle name="star" className={styles.star} />
          <div className={`${styles.product} ${styles.soap}`}>
            <Image
              src="/images/hero-soap.webp"
              alt="Nourishing Tallow Liquid Soap Tallownara"
              width={480}
              height={760}
              sizes="(max-width: 700px) 120px, 170px"
              loading="eager"
            />
          </div>
          <div className={`${styles.product} ${styles.calendula}`}>
            <Image
              src="/images/hero-calendula.webp"
              alt="Luxury Calendula Tallow Balm Tallownara"
              width={660}
              height={660}
              sizes="(max-width: 700px) 200px, 330px"
              preload
            />
          </div>
          <div className={`${styles.product} ${styles.multifungsi}`}>
            <Image
              src="/images/hero-multifungsi.webp"
              alt="Tallow Balm Multifungsi Tallownara"
              width={660}
              height={700}
              sizes="(max-width: 700px) 140px, 210px"
              loading="eager"
            />
          </div>
          <div className={styles.paperNote}>
            <span>
              Untuk kulitmu,
              <br />
              dengan sepenuh hati.
            </span>
            <Icon name="heart" size={21} />
          </div>
          <div className={styles.handNote} aria-hidden="true">
            sedikit kebaikan,
            <br />
            setiap hari{" "}
            <svg viewBox="0 0 110 40" fill="none">
              <path
                d="M4 10q60 37 98 1m-20-7 20 7-11 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </CollageMotion>
      </div>
      <div className={styles.values}>
        <div className="container">
          <span>
            <Icon name="leaf" size={17} />
            Berbasis tallow Nusantara
          </span>
          <span className={styles.valueStar} aria-hidden="true">
            ✳
          </span>
          <span>
            <Icon name="heart" size={17} />
            Dekat dengan keluarga
          </span>
          <span className={styles.valueStar} aria-hidden="true">
            ✳
          </span>
          <span>
            <Icon name="sun" size={17} />
            Kebaikan di keseharian
          </span>
        </div>
      </div>
    </section>
  );
}
