import Story, { BrandValues } from "../../components/Story";
import Breadcrumbs from "../../components/Breadcrumbs";
import { ContactBanner } from "../../components/Footer";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata(
  "Cerita Kami — Berakar di Nusantara",
  "Dari perhatian seorang ibu, tumbuh Tallownara. Kenali cerita perawatan berbasis tallow, bahan Nusantara, dan nilai yang kami bawa untuk keluarga.",
  "/about",
  "about",
);

export default function About() {
  return (
    <main id="main-content" tabIndex={-1}>
      <div className="container">
        <Breadcrumbs
          items={[
            { href: "/", label: "Beranda" },
            { href: "/about", label: "Cerita Kami" },
          ]}
        />
        <section className="page-intro">
          <span className="eyebrow">SEDIKIT TENTANG KAMI</span>
          <h1>
            Perawatan kecil.
            <br />
            <em>Cinta yang begitu besar.</em>
          </h1>
          <p className="lede">
            Kami percaya setiap perhatian kecil punya arti. Inilah cerita yang
            membawa Tallownara hadir.
          </p>
        </section>
      </div>
      <Story full />
      <BrandValues />
      <ContactBanner />
    </main>
  );
}
