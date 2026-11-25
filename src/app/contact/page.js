import { site, whatsappUrl } from "../../data/site";
import { pageMetadata } from "../../lib/seo";
import Breadcrumbs from "../../components/Breadcrumbs";
import Icon from "../../components/Icon";
import Doodle from "../../components/Doodle";
import Faq from "../../components/Faq";
import styles from "./page.module.css";

export const metadata = pageMetadata(
  "Hubungi Tallownara",
  "Hubungi Tallownara melalui WhatsApp, email, atau Instagram. Kenali produk dan dapatkan informasi pemesanan langsung dari tim kami di Cibinong, Bogor.",
  "/contact",
  "contact",
);

export default function Contact() {
  return (
    <main id="main-content" tabIndex={-1}>
      <div className="container">
        <Breadcrumbs
          items={[
            { href: "/", label: "Beranda" },
            { href: "/contact", label: "Hubungi Kami" },
          ]}
        />
        <section className={styles.contact}>
          <div className={styles.copy}>
            <span className="eyebrow">PINTU KAMI SELALU TERBUKA</span>
            <h1>
              Halo, senang
              <br />
              <em>bertemu kamu.</em>
            </h1>
            <p className="lede">
              Ingin tahu lebih banyak tentang produk, pemesanan, atau kerja
              sama? Mulai saja dengan menyapa.
            </p>
            <div className={styles.contactNote}>
              <Icon name="heart" size={24} />
              <p>
                Setiap pertanyaan adalah
                <br />
                awal percakapan yang baik.
              </p>
              <Doodle name="flower" />
            </div>
          </div>
          <div className={styles.channels}>
            <a
              href={whatsappUrl()}
              className={`${styles.channel} sage`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className={styles.channelIcon}>
                <Icon name="whatsapp" size={27} />
              </span>
              <div>
                <span>YUK, NGOBROL LANGSUNG</span>
                <h2>WhatsApp</h2>
                <p>{site.phone}</p>
              </div>
              <Icon name="diagonal" size={24} />
              <span className="visually-hidden">(tab baru)</span>
            </a>
            <a
              href={`mailto:${site.email}`}
              className={`${styles.channel} peach`}
            >
              <span className={styles.channelIcon}>
                <Icon name="mail" size={27} />
              </span>
              <div>
                <span>UNTUK CERITA LEBIH PANJANG</span>
                <h2>Email</h2>
                <p>{site.email}</p>
              </div>
              <Icon name="diagonal" size={24} />
            </a>
            <a
              href={site.instagram}
              className={`${styles.channel} butter`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className={styles.channelIcon}>
                <Icon name="instagram" size={27} />
              </span>
              <div>
                <span>POTONGAN KESEHARIAN KAMI</span>
                <h2>Instagram</h2>
                <p>@tallownara</p>
              </div>
              <Icon name="diagonal" size={24} />
              <span className="visually-hidden">(tab baru)</span>
            </a>
            <div className={styles.location}>
              <Icon name="pin" size={22} />
              <div>
                <strong>{site.location}</strong>
                <p>Berakar di Nusantara, terhubung dari mana saja.</p>
                <a
                  className="text-link"
                  href={site.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lihat area di Google Maps
                  <Icon name="diagonal" size={14} />
                  <span className="visually-hidden">(tab baru)</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Faq />
    </main>
  );
}
