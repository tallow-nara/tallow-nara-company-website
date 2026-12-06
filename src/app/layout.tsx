import type { ReactNode } from "react";
import "./globals.css";
import { headers } from "next/headers";
import localFont from "next/font/local";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { JsonLd } from "../components/Breadcrumbs";
import { site, isIndexable } from "../data/site";
import { NavigationProgress } from "@/components/ui/navigation-progress";

const fraunces = localFont({
  src: [
    {
      path: "../assets/fonts/fraunces-normal.woff2",
      style: "normal",
      weight: "500 700",
    },
    {
      path: "../assets/fonts/fraunces-italic.woff2",
      style: "italic",
      weight: "500 600",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Georgia"],
});
const nunito = localFont({
  src: "../assets/fonts/nunito-sans.woff2",
  variable: "--font-nunito",
  weight: "400 800",
  display: "swap",
  fallback: ["Arial"],
});

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Tallownara — Tallow Skincare untuk Keluarga",
    template: "%s | Tallownara",
  },
  description: site.description,
  robots: { index: isIndexable(), follow: true },
  icons: { icon: "/favicon.svg", apple: "/apple-icon.png" },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers();
  const locale = requestHeaders.get("x-tallownara-language") === "en" ? "en" : "id";
  const admin = requestHeaders.get("x-tallownara-shell") === "admin";
  return (
    <html lang={locale} className={`${fraunces.variable} ${nunito.variable}`}>
      <body data-admin={admin ? "" : undefined}>
        <NavigationProgress label={locale === "en" ? "Loading page…" : "Memuat halaman…"}>
          <a href="#main-content" className="skip-link">
            {locale === "en" ? "Skip to content" : "Langsung ke konten"}
          </a>
          {!admin && <Navbar locale={locale} />}
          {children}
          {!admin && <Footer locale={locale} />}
        </NavigationProgress>
        {!admin && <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${site.url}/#organization`,
                name: site.name,
                url: site.url,
                email: site.email,
                telephone: site.phone,
                sameAs: [site.instagram],
              },
              {
                "@type": "WebSite",
                "@id": `${site.url}/#website`,
                name: site.name,
                url: site.url,
                inLanguage: locale === "en" ? "en" : "id-ID",
                publisher: { "@id": `${site.url}/#organization` },
              },
            ],
          }}
        />}
      </body>
    </html>
  );
}
