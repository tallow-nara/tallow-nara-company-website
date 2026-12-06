import type { Locale, ContentKind, PublishedContent, QueryParams } from "../../lib/commerce/types";
import type { AccountOrder } from "../../lib/commerce/database";
import "server-only";
import Image from "next/image";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { ChevronRight } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { catalog, content } from "../../lib/commerce/catalog";
import { backend, configured, sessionClient, verifiedUser } from "../../lib/commerce/supabase";
import { readOrder, shopSettings, value } from "../../lib/commerce/orders";
import { accountDestination, localPath, money, statusLabel, formatDate } from "../../lib/commerce/ui";
import { savedShipping } from "../../lib/commerce/validation";
import { pageMetadata } from "../../lib/seo";
import { site } from "../../data/site";
import Hero from "../Hero";
import Story, { BrandValues } from "../Story";
import { ContactBanner } from "../Footer";
import Comparison from "../Comparison";
import IngredientExplorer from "../IngredientExplorer";
import RitualGuide from "../RitualGuide";
import ProductSection from "../ProductSection";
import Faq from "../Faq";
import ProductGallery from "../ProductGallery";
import ProductCatalog from "../ProductCatalog";
import AccountForm from "./AccountForm";
import AccountDetails from "./AccountDetails";
import { Cart } from "./Cart";
import { BuyProduct } from "./BuyProduct";
import Checkout from "./Checkout";
import { Button } from "../ui/button";
import { OrderDetail } from "./Order";
import { Page } from "./Fields";
import styles from "./Commerce.module.css";

const labels: Record<string, [string, string]> = {
  home: ["Perawatan Tallow untuk Keluarga", "Tallow Skincare for the Family"],
  shop: ["Produk", "Products"], about: ["Cerita Kami", "Our Story"],
  contact: ["Hubungi Kami", "Contact Us"], articles: ["Artikel", "Articles"],
  cart: ["Keranjang", "Cart"], checkout: ["Checkout", "Checkout"],
  account: ["Akun", "Account"], products: ["Produk", "Products"],
};

export function localizedMetadata(title: string, description: string, locale: Locale, path: string, image: string) {
  return {
    ...pageMetadata(title, description, localPath(locale, path), image),
    alternates: {
      canonical: localPath(locale, path),
      languages: { id: localPath("id", path), en: localPath("en", path) },
    },
    openGraph: {
      ...pageMetadata(title, description, localPath(locale, path), image).openGraph,
      locale: locale === "en" ? "en_US" : "id_ID",
    },
  };
}

export async function storeMetadata(locale: Locale, routes: string[] = []) {
  const [section = "home", slug] = routes;
  const language = locale === "en" ? 1 : 0;
  const title = labels[section]?.[language] ?? site.name;
  if (["checkout", "cart", "account"].includes(section)) {
    return { title, robots: { index: false, follow: false } };
  }
  const path = section === "home" ? "/" : "/" + routes.join("/");
  const product = section === "products" && slug ? (await catalog(locale)).find((entry) => entry.slug === slug) : undefined;
  const article = section === "articles" && slug ? (await content("article", locale)).find((entry) => entry.slug === slug) : undefined;
  const defaultDescription = language ? "Explore Tallownara’s tallow-based balms and soap, made for everyday skincare." : site.description;
  const og = ["home", "shop", "about", "contact"].includes(section) ? section
    : product && ["calendula", "multifungsi", "soap"].includes(product.id) ? product.id : "home";
  return localizedMetadata(product?.name ?? article?.title ?? title, product?.description ?? article?.body.slice(0, 155) ?? defaultDescription, locale, path, og);
}

function TileImage({ src, alt }: { src?: string; alt?: string }) {
  return src && <Image src={src} alt={alt ?? ""} className={styles.tileImage} width={500} height={300} unoptimized />;
}

export async function HomeContent({ locale = "id" }: { locale?: Locale }) {
  const en = locale === "en";
  const [achievements, testimonies, articles] = await Promise.all([
    content("achievement", locale), content("testimonial", locale), content("article", locale),
  ]);
  const sections: [string, ContentKind, PublishedContent[]][] = [
    [en ? "Achievements" : "Pencapaian", "achievement", achievements],
    [en ? "Testimonials" : "Testimoni", "testimonial", testimonies],
    [en ? "Articles" : "Artikel", "article", articles.slice(0, 3)],
  ];
  return sections.map(([title, kind, entries]) => entries.length > 0 && <section key={kind} className="container section">
    <div className="section-heading"><h2>{title}</h2></div>
    <div className={styles.tiles}>{entries.map((entry) => <article key={entry.id} className={styles.panel + " " + styles.stack}>
      <TileImage src={entry.image} alt={entry.title || entry.name} />
      {kind === "testimonial" ? <>
        <blockquote>{entry.body}</blockquote>
        <p><strong>{entry.name}</strong> · {entry.rating}/5</p>
      </> : <>
        <h3>{kind === "article" ? <Link href={localPath(locale, "/articles/" + entry.slug)}>{entry.title}</Link> : entry.title}</h3>
        <p>{kind === "article" && entry.body.length > 180 ? entry.body.slice(0, 180) + "…" : entry.body}</p>
      </>}
    </article>)}</div>
  </section>);
}

async function Articles({ locale, slug }: { locale: Locale; slug?: string }) {
  const en = locale === "en";
  const entries = await content("article", locale);
  if (slug) {
    const item = entries.find((entry) => entry.slug === slug);
    if (!item) notFound();
    return <Page title={item.title}>
      <article className={styles.panel + " " + styles.stack}>
        <Link className="text-link" href={localPath(locale, "/articles")}>{en ? "All articles" : "Semua artikel"}</Link>
        <TileImage src={item.image} alt={item.title} /><p className={styles.lines}>{item.body}</p>
      </article>
    </Page>;
  }
  return <Page title={en ? "Articles" : "Artikel"}>
    {!entries.length && <p>{en ? "No articles have been published yet." : "Belum ada artikel yang terbit."}</p>}
    <div className={styles.tiles}>{entries.map((entry) => <article key={entry.id} className={styles.panel + " " + styles.stack}>
      <TileImage src={entry.image} alt={entry.title} />
      <h2><Link href={localPath(locale, "/articles/" + entry.slug)}>{entry.title}</Link></h2>
      <p>{entry.body.length > 180 ? entry.body.slice(0, 180) + "…" : entry.body}</p>
    </article>)}</div>
  </Page>;
}

function AccountOrders({ list, locale, page }: { list: AccountOrder[]; locale: Locale; page: number }) {
  const en = locale === "en";
  const account = localPath(locale, "/account");
  return <section id="pesanan-saya" className={styles.accountOrders + " " + styles.stack} aria-labelledby="orders-heading">
    <h2 id="orders-heading">{en ? "My orders" : "Pesanan Saya"}</h2>
    {list.length === 0 && <div className={styles.panel + " " + styles.stack}>
      <p>{en ? "No orders to show." : "Belum ada pesanan untuk ditampilkan."}</p>
      {page === 0 && <div><Button asChild variant="outline"><Link href={localPath(locale, "/shop")}>{en ? "Browse products" : "Jelajahi produk"}</Link></Button></div>}
    </div>}
    {list.length > 0 && <ul className={styles.accountOrderList}>
      {list.slice(0, 30).map((order) => <li key={order.id}>
        <Link className={styles.accountOrder} href={account + "/orders/" + order.id}>
          <div className={styles.orderIdentity}>
            <strong>{en ? "Order" : "Pesanan"} #{order.number}</strong>
            <time dateTime={order.created_at}>{formatDate(order.created_at, locale)}</time>
          </div>
          <div className={styles.orderAmount}>
            <span className={styles.badge}>{statusLabel(order.state, locale)}</span>
            <strong>{money(order.total, locale)}</strong>
          </div>
          <ChevronRight aria-hidden size={17} />
        </Link>
      </li>)}
    </ul>}
    {(page > 0 || list.length > 30) && <nav className={styles.row} aria-label={en ? "Order pages" : "Halaman pesanan"}>
      {page > 0 && <Link href={account + "?page=" + (page - 1) + "#pesanan-saya"} className="text-link">{en ? "Previous" : "Sebelumnya"}</Link>}
      {list.length > 30 && <Link href={account + "?page=" + (page + 1) + "#pesanan-saya"} className="text-link">{en ? "Next" : "Berikutnya"}</Link>}
    </nav>}
  </section>;
}

export async function Storefront({ locale, routes = [], searchParams }: { locale: Locale; routes?: string[]; searchParams?: Promise<QueryParams> }) {
  const en = locale === "en";
  const [section = "home", second, third, extra] = routes;
  const account = localPath(locale, "/account");
  const checkout = localPath(locale, "/checkout");
  if (extra || (section !== "account" && third)) notFound();

  if (section === "articles") return <Articles locale={locale} slug={second} />;

  if (section === "cart" && !second) return <Page title={en ? "Shopping cart" : "Keranjang belanja"}>
    <Cart locale={locale} catalog={await catalog(locale)} />
  </Page>;

  if (section === "account" || section === "checkout") {
    const isOrder = section === "account" && second === "orders" && third;
    if (second && !isOrder) notFound();
    if (isOrder && !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(third)) notFound();
    const title = section === "checkout" ? "Checkout" : en ? "Account" : "Akun";
    if (!configured()) return <Page title={title} narrow><p>
      {en ? "Account and checkout are currently unavailable." : "Layanan akun dan checkout belum tersedia."}
    </p></Page>;
    const client = await sessionClient();
    const user = await verifiedUser(client);
    if (!user && (isOrder || section === "checkout")) {
      const next = isOrder ? account + "/orders/" + third : checkout;
      redirect(account + "?next=" + encodeURIComponent(next));
    }
    const query = await searchParams;
    if (!user) {
      const next = localPath(locale, accountDestination(query?.next, locale) ?? "/account");
      const fromCheckout = next === checkout;
      return <Page title={fromCheckout ? (en ? "Sign in to checkout" : "Masuk untuk checkout")
        : (en ? "Sign in or create an account" : "Masuk atau daftar akun")} narrow>
        {fromCheckout && <p className={styles.accountIntro}>{en
          ? "Your products are saved in this browser. Sign in or create an account to arrange delivery and track your order."
          : "Produk Anda tersimpan di keranjang browser ini. Masuk atau daftar untuk mengatur pengiriman dan memantau pesanan."}</p>}
        <AccountForm locale={locale} next={next} />
        {fromCheckout && <Button asChild variant="link"><Link href={localPath(locale, "/cart")}>{en ? "Back to cart" : "Kembali ke keranjang"}</Link></Button>}
      </Page>;
    }
    if (isOrder) {
      const order = value(await readOrder(client, third));
      if (!order || order.buyer_id !== user.id) notFound();
      return <Page title={(en ? "Order" : "Pesanan") + " #" + order.number}><OrderDetail order={order} locale={locale} /></Page>;
    }
    const profileQuery = client.from("shop_customer_profiles").select("display_name,shipping")
      .eq("user_id", user.id).maybeSingle();
    const phone = user.phone_confirmed_at && user.phone ? "+" + user.phone.replace(/^\+/, "") : "";
    if (section === "checkout") {
      const [products, profileResult, settings] = await Promise.all([catalog(locale), profileQuery, shopSettings(backend())]);
      const profile = value(profileResult);
      return <Page title="Checkout">
        <Checkout pickupAddress={settings.pickup_address ?? ""} catalog={products} locale={locale} phone={phone} name={profile?.display_name} shipping={savedShipping.safeParse(profile?.shipping).data} />
      </Page>;
    }
    const page = Math.min(99999, Math.max(0, Number.parseInt(String(query?.page ?? ""), 10) || 0));
    const [profileResult, orderResult] = await Promise.all([
      profileQuery,
      client.from("shop_orders").select("id,number,state,total,created_at,expires_at")
        .eq("buyer_id", user.id).order("number", { ascending: false }).range(page * 30, page * 30 + 30),
    ]);
    const profile = value(profileResult);
    const details = profile && { ...profile, shipping: savedShipping.safeParse(profile.shipping).data ?? null };
    return <main id="main-content" tabIndex={-1} className={styles.page + " " + styles.accountPage}>
      <AccountDetails locale={locale} profile={details} email={user.email_confirmed_at ? user.email ?? "" : ""} phone={phone} />
      <AccountOrders list={value(orderResult) ?? []} locale={locale} page={page} />
    </main>;
  }

  if (!en) notFound();
  if (section === "products" && second) {
    const products = await catalog(locale);
    const product = products.find((item) => item.slug === second);
    if (!product) notFound();
    return <Page title={product.name}>
      <div className={styles.grid}>
        {product.gallery?.length > 0 && <ProductGallery product={product} locale={locale} />}
        <div className={styles.panel + " " + styles.stack}>
          <p>{product.description}</p>
          {product.bpom && <p className={styles.badge}>BPOM {product.bpom}</p>}
          {product.benefits && product.benefits.length > 0 && <ul>{product.benefits.map((item) => <li key={item}>{item}</li>)}</ul>}
          <div id="beli-produk"><BuyProduct product={product} locale={locale} /></div>
          <div className={styles.row}>
            {product.shopee && <a className="text-link" href={product.shopee}>View on Shopee</a>}
            <a href={"https://wa.me/" + site.whatsapp} className="text-link">Ask us on WhatsApp</a>
          </div>
          {product.story && <><h2>About this product</h2><p>{product.story}</p></>}
          <h2>Ingredients</h2><ul>{product.ingredients.map((item, index) => <li key={index}>{item}</li>)}</ul>
          <h2>How to use</h2><ol>{product.steps.map(({ title, text }, index) => <li key={index}>{title && <strong>{title}. </strong>}{text}</li>)}</ol>
          <h2>Safety and care</h2><p>{product.safety || "Follow the directions and ingredient list on the packaging."}</p>
          {product.faqs?.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
        </div>
      </div>
      <ProductSection products={products} locale={locale} relatedTo={product.id} />
    </Page>;
  }
  if (second) notFound();
  if (section === "shop" || section === "home") {
    const products = await catalog(locale);
    if (section === "shop") return <Page title="Products">
      <ProductCatalog products={products} locale={locale} />
      <Comparison products={products} locale={locale} />
    </Page>;
    return <main id="main-content" tabIndex={-1}>
      <Hero locale={locale} />
      <ProductSection products={products} locale={locale} />
      <Comparison products={products} locale={locale} />
      <IngredientExplorer products={products} locale={locale} />
      <Story locale={locale} />
      <RitualGuide products={products} locale={locale} />
      <Faq locale={locale} />
      <HomeContent locale={locale} />
      <ContactBanner locale={locale} />
    </main>;
  }
  if (section === "about") return <Page title="Our story">
    <Story full locale={locale} />
    <BrandValues locale={locale} />
    <ContactBanner locale={locale} />
  </Page>;
  if (section === "contact") return <Page title="Contact Tallownara" narrow>
    <div className={styles.panel + " " + styles.stack}>
      <p>Talk to us about our products or an order.</p>
      <a href={"https://wa.me/" + site.whatsapp} className="text-link">WhatsApp · {site.phone}</a>
      <a href={"mailto:" + site.email} className="text-link">{site.email}</a>
      <a href={site.instagram} className="text-link">Instagram · @tallownara</a>
      <a href={site.maps} className="text-link">{site.location}</a>
    </div>
    <Faq locale={locale} />
  </Page>;
  notFound();
}
