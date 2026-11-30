import { notFound } from "next/navigation";
import { catalog } from "../../../lib/commerce/catalog";
import { BuyProduct } from "../../../components/commerce/Cart";
import { whatsappUrl } from "../../../data/site";
import { pageMetadata } from "../../../lib/seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import ProductGallery from "../../../components/ProductGallery";
import ProductSection from "../../../components/ProductSection";
import Faq from "../../../components/Faq";
import Icon from "../../../components/Icon";
import styles from "../../../components/Detail.module.css";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const p = (await catalog()).find((item) => item.slug === slug);
  if (!p) return {};
  const path = "/products/" + p.slug;
  return {
    ...pageMetadata(p.name, p.description, path, ["calendula", "multifungsi", "soap"].includes(p.id) ? p.id : "home"),
    alternates: { canonical: path, languages: { id: path, en: "/en" + path } },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const [{ slug }, products] = await Promise.all([params, catalog()]);
  const product = products.find((item) => item.slug === slug);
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
          {product.gallery?.length > 0 && <ProductGallery product={product} />}
          <div className={styles.info}>
            {product.label && <span className="eyebrow">{product.label}</span>}
            <h1>{product.name}</h1>
            <p className={styles.intro}>{product.description}</p>
            <div className={styles.badges}>
              {product.category && <span className={styles.badge}>
                <Icon name="leaf" size={13} />
                {product.category}
              </span>}
              {product.bpom && (
                <span className={styles.badge}>BPOM {product.bpom}</span>
              )}
            </div>
            {product.benefits && product.benefits.length > 0 && <ul className={styles.benefits}>
              {product.benefits.map((item) => (
                <li key={item}>
                  <Icon name="check" size={17} />
                  {item}
                </li>
              ))}
            </ul>}
            <div id="beli-produk"><BuyProduct product={product} locale="id" /></div>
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
              {product.shopee && <a
                href={product.shopee}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-secondary"
              >
                <Icon name="bag" size={19} />
                Lihat di Shopee
                <Icon name="diagonal" size={17} />
                <span className="visually-hidden">(tab baru)</span>
              </a>}
            </div>
            {product.story && <section className={styles.detailSection}>
              <h2>Kenalan lebih dekat.</h2>
              <p>{product.story}</p>
            </section>}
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
                  <li key={step.title + step.text}>
                    {step.title && <h3>{step.title}</h3>}
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </section>
            {product.safety && <section className={styles.detailSection}>
              <h2>Instruksi keamanan dan perawatan</h2><p>{product.safety}</p>
            </section>}
            {product.faqs && product.faqs.length > 0 && <Faq items={product.faqs} compact />}
          </div>
        </div>
      </div>
      <ProductSection relatedTo={product.id} products={products} />
      <div className={styles.mobileBuy}>
        <span>{product.shortName || product.name}</span>
        {product.variants.some(({ available }) => available > 0) ? <a href="#beli-produk" className="button">Pilih varian</a> : <a
          href={whatsappUrl(product.name)}
          className="button"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="whatsapp" size={17} />
          Tanya di WhatsApp<span className="visually-hidden">(tab baru)</span>
        </a>}
      </div>
    </main>
  );
}
