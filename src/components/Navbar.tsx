"use client";
import type { Locale } from "../lib/commerce/types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { site } from "../data/site";
import { localPath, navigationFor } from "../lib/commerce/ui";
import Icon from "./Icon";
import styles from "./Shell.module.css";

export default function Navbar({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const navigation = navigationFor(locale);
  const pathname = usePathname();
  const originalPath = en ? pathname.replace(/^\/en(?=\/|$)/, "") || "/" : pathname;
  const alternatePath = originalPath.startsWith("/admin") ? "/en" : localPath(en ? "id" : "en", originalPath);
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
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <a href={alternatePath} className={styles.language} hrefLang={en ? "id" : "en"}
            lang={en ? "id" : "en"}>{en ? "ID" : "EN"}<span className="visually-hidden">
              {en ? " Bahasa Indonesia" : " English"}
            </span></a>
          <button
            ref={toggleRef}
            className={styles.menuToggle}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? (en ? "Close menu" : "Tutup menu") : (en ? "Open menu" : "Buka menu")}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} size={24} />
          </button>
        </div>
        <nav
          id="mobile-navigation"
          aria-label={en ? "Mobile navigation" : "Navigasi mobile"}
          className={styles.mobileNav}
          hidden={!open}
        >
          {navigation.map((item) => (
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
