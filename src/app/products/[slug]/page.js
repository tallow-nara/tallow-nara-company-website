import { notFound } from "next/navigation";
import { products, getProduct } from "../../../data/products";
import { whatsappUrl } from "../../../data/site";
import { pageMetadata } from "../../../lib/seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import ProductGallery from "../../../components/ProductGallery";
import ProductSection from "../../../components/ProductSection";
import Faq from "../../../components/Faq";
import Icon from "../../../components/Icon";
import styles from "../../../components/Detail.module.css";

export const dynamic = "force-static";
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }) {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return pageMetadata(p.name, p.description, `/products/${p.slug}`, p.id);
}

export default async function ProductPage({ params }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  return (
    <main id="main-content" tabIndex={-1} className={styles.detailPage}>
      <div className="container">
        <Breadcrumbs
          items={[
            { href: "/", label: "Beranda" },
            { href: "/shop", label: "Produk" },
            { href: `/products/${product.slug}`, label: product.name },
          ]}
        />
        <div className={styles.detail}>
          <ProductGallery product={product} />
          <div className={styles.info}>
            <span className="eyebrow">{product.label}</span>
            <h1>{product.name}</h1>
            <p className={styles.intro}>{product.description}</p>
            <div className={styles.badges}>
              <span className={styles.badge}>
                <Icon name="leaf" size={13} />
                {product.category} berbasis tallow
              </span>
              {product.bpom && (
                <span className={styles.badge}>BPOM {product.bpom}</span>
              )}
            </div>
            <ul className={styles.benefits}>
              {product.benefits.map((item) => (
                <li key={item}>
                  <Icon name="check" size={17} />
                  {item}
                </li>
              ))}
            </ul>
            <div className={styles.buyLinks}>
              <a
                href={whatsappUrl(product.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="button"
              >
                <Icon name="whatsapp" size={19} />
                Tanya di WhatsApp
                <Icon name="arrow" size={17} />
                <span className="visually-hidden">(tab baru)</span>
              </a>
              <a
                href={product.shopee}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-secondary"
              >
                <Icon name="bag" size={19} />
                Lihat di Shopee
                <Icon name="diagonal" size={17} />
                <span className="visually-hidden">(tab baru)</span>
              </a>
            </div>
            <p className={styles.buyNote}>
              Pilihan dan harga terbaru tersedia di Shopee atau WhatsApp.
            </p>
            <section className={styles.detailSection}>
              <h2>Kenalan lebih dekat.</h2>
              <p>{product.story}</p>
            </section>
            <section className={styles.detailSection}>
              <h2>Bahan-bahan pilihan.</h2>
              <ul className={styles.ingredientChips}>
                {product.ingredients.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="fine-print">
                Lihat label kemasan untuk daftar komposisi lengkap.
              </p>
            </section>
            <section className={styles.detailSection}>
              <h2>Waktunya merawat diri.</h2>
              <ol className={styles.directions}>
                {product.steps.map((step) => (
                  <li key={step.title}>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </section>
            <Faq items={product.faqs} compact />
          </div>
        </div>
      </div>
      <ProductSection relatedTo={product.id} />
      <div className={styles.mobileBuy}>
        <span>{product.shortName}</span>
        <a
          href={whatsappUrl(product.name)}
          className="button"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="whatsapp" size={17} />
          Tanya di WhatsApp<span className="visually-hidden">(tab baru)</span>
        </a>
      </div>
    </main>
  );
}
