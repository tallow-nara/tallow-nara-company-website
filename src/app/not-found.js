import Link from "next/link";
import Icon from "../components/Icon";
export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="container">
      <div className="not-found">
        <span className="eyebrow">
          404 — SEPERTINYA TERSLIP DI HALAMAN LAIN
        </span>
        <h1>
          Mari kembali ke
          <br />
          <em>hal-hal yang baik.</em>
        </h1>
        <p>
          Halaman yang kamu cari tidak ditemukan. Jelajahi produk atau kembali
          ke beranda Tallownara.
        </p>
        <div className="actions">
          <Link className="button" href="/shop">
            Jelajahi produk
            <Icon name="arrow" />
          </Link>
          <Link className="text-link" href="/">
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
