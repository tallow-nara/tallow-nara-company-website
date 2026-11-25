import Link from "next/link";
import { navigation, site, whatsappUrl } from "../data/site";
import Icon from "./Icon";
import Botanical from "./Botanical";
import styles from "./Shell.module.css";

export function ContactBanner() {
  return (
    <section
      className={styles.contactBanner}
      aria-labelledby="contact-banner-title"
    >
      <div className={`container ${styles.bannerInner}`}>
        <Botanical className={styles.bannerFlower} />
        <div>
          <span className="eyebrow">ADA YANG INGIN DICERITAKAN?</span>
          <h2 id="contact-banner-title">
            Yuk, mulai dari <em>percakapan kecil.</em>
          </h2>
          <p>Kami senang membantu kamu mengenal Tallownara lebih dekat.</p>
        </div>
        <a
          className="button button-light"
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="whatsapp" />
          Sapa di WhatsApp
          <Icon name="arrow" />
          <span className="visually-hidden">(tab baru)</span>
        </a>
      </div>
    </section>
  );
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <Link className={styles.logo} href="/">
              Tallow<span>nara</span>
              <span className={styles.logoDot} aria-hidden="true">
                ✳
              </span>
            </Link>
            <p>
              Perawatan kecil.
              <br />
              Cinta yang besar untuk keluarga.
            </p>
            <a
              className="text-link"
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="instagram" size={18} />
              @tallownara
              <span className="visually-hidden"> di Instagram (tab baru)</span>
            </a>
            <div>
              <a className="text-link" href="/brochure.pdf" download>
                <Icon name="download" size={16} />
                Unduh brosur (PDF)
              </a>
            </div>
          </div>
          <div>
            <h2>Jelajahi</h2>
            <ul>
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Tetap terhubung</h2>
            <ul>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {site.phone}
                  <span className="visually-hidden">
                    {" "}
                    di WhatsApp (tab baru)
                  </span>
                </a>
              </li>
              <li>
                <span>{site.location}</span>
              </li>
            </ul>
          </div>
          <div className={styles.footerNote}>
            <Icon name="heart" size={26} />
            <p>
              Dari Nusantara,
              <br />
              dengan sepenuh hati.
            </p>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>
            © {new Date().getFullYear()} Tallownara. Seluruh hak cipta
            dilindungi.
          </span>
          <span>Berakar pada alam. Dekat dengan keluarga.</span>
        </div>
      </div>
    </footer>
  );
}
