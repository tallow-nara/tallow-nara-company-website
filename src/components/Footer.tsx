import type { Locale } from "../lib/commerce/types";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { site, whatsappUrl } from "../data/site";
import { localPath, navigationFor } from "../lib/commerce/ui";
import Icon from "./Icon";
import Botanical from "./Botanical";
import styles from "./Shell.module.css";

export function ContactBanner({ locale = "id" }: { locale?: Locale }) {
  const en = locale === "en";
  return (
    <section
      className={styles.contactBanner}
      aria-labelledby="contact-banner-title"
    >
      <div className={`container ${styles.bannerInner}`}>
        <Botanical className={styles.bannerFlower} />
        <div>
          <span className="eyebrow">{en ? "HAVE A QUESTION?" : "ADA YANG INGIN DICERITAKAN?"}</span>
          <h2 id="contact-banner-title">
            {en ? "Let’s start with " : "Yuk, mulai dari "}<em>{en ? "a conversation." : "percakapan kecil."}</em>
          </h2>
          <p>{en ? "We’re happy to help you get to know Tallownara." : "Kami senang membantu kamu mengenal Tallownara lebih dekat."}</p>
        </div>
        <a
          className="button button-light"
          href={en ? "https://wa.me/" + site.whatsapp : whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="whatsapp" />
          {en ? "Say hello on WhatsApp" : "Sapa di WhatsApp"}
          <Icon name="arrow" />
          <span className="visually-hidden">{en ? "(new tab)" : "(tab baru)"}</span>
        </a>
      </div>
    </section>
  );
}

export default function Footer({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const navigation = navigationFor(locale);
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <Link className={styles.logo} href={localPath(locale, "/")}>
              Tallow<span>nara</span>
              <span className={styles.logoDot} aria-hidden="true">
                ✳
              </span>
            </Link>
            <p>
              {en ? "Small acts of care." : "Perawatan kecil."}
              <br />
              {en ? "A lot of love for the family." : "Cinta yang besar untuk keluarga."}
            </p>
            <a
              className="text-link"
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="instagram" size={18} />
              @tallownara
              <span className="visually-hidden">{en ? " on Instagram (new tab)" : " di Instagram (tab baru)"}</span>
            </a>
            <div>
              <a className="text-link" href="/pdf/Product%20Catalog%20Tallownara.pdf" download>
                <Icon name="download" size={16} />
                {en ? "Download catalogue (PDF)" : "Unduh katalog (PDF)"}
              </a>
            </div>
          </div>
          <div>
            <h2>{en ? "Explore" : "Jelajahi"}</h2>
            <ul>
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{en ? "Stay in touch" : "Tetap terhubung"}</h2>
            <ul>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                <a
                  href={en ? "https://wa.me/" + site.whatsapp : whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {site.phone}
                  <span className="visually-hidden">
                    {" "}
                    {en ? "on WhatsApp (new tab)" : "di WhatsApp (tab baru)"}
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
              {en ? "From Indonesia," : "Dari Nusantara,"}
              <br />
              {en ? "with care." : "dengan sepenuh hati."}
            </p>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>
            © {new Date().getFullYear()} Tallownara. {en ? "All rights reserved." : "Seluruh hak cipta dilindungi."}
          </span>
          <span>{en ? "Inspired by nature. Made for families." : "Berakar pada alam. Dekat dengan keluarga."}</span>
        </div>
      </div>
    </footer>
  );
}
