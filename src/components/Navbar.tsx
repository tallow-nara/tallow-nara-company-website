"use client";
import type { Locale } from "../lib/commerce/types";
import { NavigationLink as Link, useNavigationProgress } from "@/components/ui/navigation-progress";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { useCart } from "../lib/commerce/cart-client";
import { Button } from "./ui/button";
import { site } from "../data/site";
import { accountDestination, localPath, navigationFor } from "../lib/commerce/ui";
import Icon from "./Icon";
import styles from "./Shell.module.css";

function LanguageLink({ href, locale }: { href: string; locale: Locale }) {
  const { startDocumentNavigation } = useNavigationProgress();
  return <a href={href} className={styles.language} hrefLang={locale} lang={locale} onClick={(event) => {
    if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      startDocumentNavigation();
    }
  }}>
    {locale === "id" ? "ID" : "EN"}<span className="visually-hidden">{locale === "id" ? " Bahasa Indonesia" : " English"}</span>
  </a>;
}

function AccountLanguageLink({ href, locale }: { href: string; locale: Locale }) {
  const search = useSearchParams();
  const alternate = locale === "id" ? "en" : "id";
  const destination = accountDestination(search.get("next"), locale);
  const query = destination ? "?" + new URLSearchParams({ next: localPath(alternate, destination) }) : "";
  return <LanguageLink href={href + query} locale={alternate} />;
}

export default function Navbar({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const navigation = navigationFor(locale);
  const cartPath = localPath(locale, "/cart");
  const { items } = useCart();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const pathname = usePathname();
  const originalPath = en ? pathname.replace(/^\/en(?=\/|$)/, "") || "/" : pathname;
  const alternatePath = originalPath.startsWith("/admin") ? "/en" : localPath(en ? "id" : "en", originalPath);
  const languageLink = <LanguageLink href={alternatePath} locale={en ? "id" : "en"} />;
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isCurrent = (href: string) =>
    href === localPath(locale, "/shop")
      ? pathname === href || originalPath.startsWith("/products/")
      : pathname === href || (href !== localPath(locale, "/") && pathname.startsWith(href + "/"));
  function closeMenu() {
    setOpen(false);
    toggleRef.current?.focus();
  }
  return (
    <>
      <div className={styles.announcement}>
        <span>{en ? "Rooted in Indonesia." : "Berakar di Nusantara."}</span>
        <Icon name="sun" size={12} />
        <span>{en ? "Made with care." : "Dibuat dengan cinta."}</span>
      </div>
      <header
        className={styles.header}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) closeMenu();
        }}
      >
        <div className={`container ${styles.headerInner}`}>
          <Link
            href={localPath(locale, "/")}
            aria-label={en ? "Tallownara — Home" : "Tallownara — Beranda"}
            className={styles.logo}
            onClick={() => setOpen(false)}
          >
            Tallow<span>nara</span>
            <span className={styles.logoDot} aria-hidden="true">
              ✳
            </span>
          </Link>
          <nav aria-label={en ? "Main navigation" : "Navigasi utama"} className={styles.desktopNav}>
            {navigation.filter((item) => item.href !== cartPath).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className={styles.utilities}>
            {originalPath === "/account" ? <Suspense fallback={languageLink}>
              <AccountLanguageLink href={alternatePath} locale={locale} />
            </Suspense> : languageLink}
            <Button asChild variant="outline" className={styles.cartButton}>
              <Link href={cartPath} onClick={() => setOpen(false)} aria-current={isCurrent(cartPath) ? "page" : undefined}
                aria-label={(en ? "Cart, " : "Keranjang, ") + cartCount + (en ? " items" : " produk")}>
                <Icon name="bag" size={17} /><span>{en ? "Cart" : "Keranjang"}</span><b>{cartCount}</b>
              </Link>
            </Button>
            <Button type="button" variant="ghost" ref={toggleRef} className={styles.menuToggle}
              aria-expanded={open} aria-controls="mobile-navigation"
              aria-label={open ? (en ? "Close menu" : "Tutup menu") : (en ? "Open menu" : "Buka menu")}
              onClick={() => setOpen(!open)}>
              <Icon name={open ? "close" : "menu"} size={24} />
            </Button>
          </div>
        </div>
        <nav
          id="mobile-navigation"
          aria-label={en ? "Mobile navigation" : "Navigasi mobile"}
          className={styles.mobileNav}
          hidden={!open}
        >
          {navigation.filter((item) => item.href !== cartPath).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
              <Icon name="arrow" size={18} />
            </Link>
          ))}
          <a
            href={"https://wa.me/" + site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            {en ? "Contact us on WhatsApp" : "Sapa di WhatsApp"}
            <Icon name="whatsapp" size={18} />
            <span className="visually-hidden">{en ? "(new tab)" : "(tab baru)"}</span>
          </a>
        </nav>
      </header>
    </>
  );
}
