import "./globals.css";
import localFont from "next/font/local";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { JsonLd } from "../components/Breadcrumbs";
import { site, isIndexable } from "../data/site";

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

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">
          Langsung ke konten
        </a>
        <Navbar />
        {children}
        <Footer />
        <JsonLd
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
                inLanguage: "id-ID",
                publisher: { "@id": `${site.url}/#organization` },
              },
            ],
          }}
        />
      </body>
    </html>
  );
}
