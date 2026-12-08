"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import type { Locale } from "@/lib/commerce/types";
import { LoadingStatus } from "./loading-indicator";

export function ImageWithLoading({ alt, locale, overlay = false, showLoading = true, ...props }: Omit<ImageProps, "onLoad" | "onError"> & {
  locale: Locale; overlay?: boolean; showLoading?: boolean;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");
  const en = locale === "en";
  const loading = showLoading && state === "loading";
  return <>
    {(loading || state === "failed") && <span className={overlay ? "image-loading-overlay" : undefined}>
      {loading ? <LoadingStatus label={en ? "Loading image…" : "Memuat gambar…"} />
        : <span role="status">{en ? "Image could not be loaded." : "Gambar gagal dimuat."}</span>}
    </span>}
    {state !== "failed" && <Image {...props} alt={alt} onLoad={() => setState("loaded")} onError={() => setState("failed")} />}
  </>;
}
