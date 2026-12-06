import { headers } from "next/headers";
import { localPath } from "../lib/commerce/ui";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import Icon from "../components/Icon";
export default async function NotFound() {
  const locale = (await headers()).get("x-tallownara-language") === "en" ? "en" : "id";
  const en = locale === "en";
  return (
    <main id="main-content" tabIndex={-1} className="container">
      <div className="not-found">
        <span className="eyebrow">
          {en ? "404 — PAGE NOT FOUND" : "404 — SEPERTINYA TERSLIP DI HALAMAN LAIN"}
        </span>
        <h1>
          {en ? "Let’s get back" : "Mari kembali ke"}
          <br />
          <em>{en ? "on track." : "hal-hal yang baik."}</em>
        </h1>
        <p>
          {en ? "Browse our products or return to the Tallownara home page." : "Halaman yang kamu cari tidak ditemukan. Jelajahi produk atau kembali ke beranda Tallownara."}
        </p>
        <div className="actions">
          <Link className="button" href={localPath(locale, "/shop")}>
            {en ? "Browse products" : "Jelajahi produk"}
            <Icon name="arrow" />
          </Link>
          <Link className="text-link" href={localPath(locale, "/")}>
            {en ? "Back to home" : "Kembali ke beranda"}
          </Link>
        </div>
      </div>
    </main>
  );
}
