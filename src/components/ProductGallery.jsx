"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Botanical from "./Botanical";
import Icon from "./Icon";
import styles from "./Detail.module.css";

export default function ProductGallery({ product }) {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const image = product.gallery[active];
  useEffect(() => {
    if (!expanded) return;
    const dialog = dialogRef.current;
    const scrollStyle = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = scrollStyle;
      dialog.close();
    };
  }, [expanded]);
  function close() {
    // The trigger is inert while a modal is open. Close it before restoring focus.
    dialogRef.current?.close();
    setExpanded(false);
    triggerRef.current?.focus();
  }
  return (
    <div className={styles.gallery}>
      <div className={`${styles.galleryStage} ${product.color}`}>
        <span className={styles.galleryNote}>
          Sedikit perhatian,
          <br />
          setiap hari.
        </span>
        <Botanical
          name={
            product.id === "soap"
              ? "lavender"
              : product.id === "calendula"
                ? "calendula"
                : "olive"
          }
          className={styles.galleryBotanical}
          sizes="(max-width:700px) 160px, 190px"
        />
        <Botanical
          name="sprig"
          className={styles.galleryBranch}
          sizes="(max-width:700px) 150px, 200px"
        />
        <Image
          key={image.src}
          src={image.src}
          alt={image.alt}
          width={700}
          height={700}
          className={
            image.type === "photo" ? styles.photoImage : styles.cutoutImage
          }
          sizes="(max-width:700px) 90vw, 44vw"
          loading="eager"
          fetchPriority="high"
        />
        <button
          ref={triggerRef}
          onClick={() => setExpanded(true)}
          className={styles.zoomButton}
          aria-label={`Perbesar gambar ${product.name}`}
        >
          <Icon name="zoom" size={19} />
        </button>
      </div>
      <div
        className={styles.thumbnails}
        role="group"
        aria-label="Pilih gambar produk"
      >
        {product.gallery.map((item, i) => (
          <button
            key={item.src}
            aria-pressed={active === i}
            aria-label={`Lihat ${i === 0 ? "kemasan" : "foto detail"} ${product.name}`}
            onClick={() => setActive(i)}
            className={product.color}
          >
            <Image src={item.src} alt="" width={75} height={75} sizes="75px" />
          </button>
        ))}
        <p>
          {active + 1} / {product.gallery.length}
          <br />
          <span>Pilih gambar untuk melihat lebih dekat.</span>
        </p>
      </div>
      {expanded && (
        <dialog
          ref={dialogRef}
          className={styles.lightbox}
          aria-label={`Gambar diperbesar: ${product.name}`}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClose={() => {
            setExpanded(false);
            triggerRef.current?.focus();
          }}
        >
          <div className={styles.lightboxHeader}>
            <span>{product.name}</span>
            <button onClick={close} aria-label="Tutup gambar">
              <Icon name="close" size={25} />
            </button>
          </div>
          <div className={`${styles.lightboxImage} ${product.color}`}>
            <Image
              src={image.src}
              alt={image.alt}
              width={1200}
              height={1200}
              sizes="(max-width:700px) 90vw, 850px"
            />
          </div>
          <a
            href={image.src}
            className="text-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka gambar asli
            <Icon name="diagonal" size={16} />
            <span className="visually-hidden">(tab baru)</span>
          </a>
        </dialog>
      )}
      <noscript>
        <p className="no-js-copy">
          <a className="text-link" href={product.gallery[1].src}>
            Lihat foto detail produk
          </a>
        </p>
      </noscript>
    </div>
  );
}
