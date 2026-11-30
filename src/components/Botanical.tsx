import Image from "next/image";
import styles from "./Botanical.module.css";

const assets = {
  flower: "chamomile",
  sprig: "olive",
  olive: "olive",
  calendula: "calendula",
  rosehip: "rosehip",
  lavender: "lavender",
  coconut: "coconut",
  tallow: "balm",
};

// Decorative photographic specimens. Product information stays in HTML.
export default function Botanical({
  name = "flower",
  className = "",
  sizes = "160px",
  eager = false,
}: { name?: keyof typeof assets; className?: string; sizes?: string; eager?: boolean }) {
  const asset = assets[name];
  if (!asset) return null;
  return (
    <span
      className={`${styles.asset} ${className}`}
      data-botanical={asset}
      aria-hidden="true"
    >
      <Image
        src={`/images/botanicals/${asset}.webp`}
        alt=""
        fill
        sizes={sizes}
        className={styles.image}
        loading={eager ? "eager" : "lazy"}
        fetchPriority="low"
        draggable={false}
      />
    </span>
  );
}
