"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { navigation, whatsappUrl } from "../data/site";
import Icon from "./Icon";
import styles from "./Shell.module.css";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const isCurrent = (href) =>
    href === "/shop"
      ? pathname === href || pathname.startsWith("/products/")
      : pathname === href;
  function closeMenu() {
    setOpen(false);
    toggleRef.current?.focus();
  }
  return (
    <>
      <div className={styles.announcement}>
        <span>Berakar di Nusantara.</span>
        <Icon name="sun" size={12} />
        <span>Dibuat dengan cinta.</span>
      </div>
      <header
        className={styles.header}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) closeMenu();
        }}
      >
        <div className={`container ${styles.headerInner}`}>
          <Link
            href="/"
            aria-label="Tallownara — Beranda"
            className={styles.logo}
            onClick={() => setOpen(false)}
          >
            Tallow<span>nara</span>
            <span className={styles.logoDot} aria-hidden="true">
              ✳
            </span>
          </Link>
          <nav aria-label="Navigasi utama" className={styles.desktopNav}>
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
          <a
            href={whatsappUrl()}
            className={`button button-secondary ${styles.headerCta}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="whatsapp" size={17} />
            Sapa Kami
            <span className="visually-hidden"> di WhatsApp (tab baru)</span>
          </a>
          <button
            ref={toggleRef}
            className={styles.menuToggle}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} size={24} />
          </button>
        </div>
        <nav
          id="mobile-navigation"
          aria-label="Navigasi mobile"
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
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            Sapa di WhatsApp
            <Icon name="whatsapp" size={18} />
            <span className="visually-hidden">(tab baru)</span>
          </a>
        </nav>
      </header>
    </>
  );
}
