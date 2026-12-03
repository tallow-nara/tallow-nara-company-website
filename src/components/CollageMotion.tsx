"use client";
import type { PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import styles from "./Hero.module.css";

export default function CollageMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function move(event: PointerEvent<HTMLDivElement>) {
    if (
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      ref.current?.style.setProperty("--move-x", `${x}px`);
      ref.current?.style.setProperty("--move-y", `${y}px`);
    });
  }
  function reset() {
    cancelAnimationFrame(frame.current);
    ref.current?.style.setProperty("--move-x", "0px");
    ref.current?.style.setProperty("--move-y", "0px");
    setHovered(false);
  }
  return (
    <div
      ref={ref}
      className={className}
      data-expanded={hovered || pinned}
      onPointerEnter={(event) => {
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(hover: hover) and (pointer: fine)").matches
        )
          setHovered(true);
      }}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {children}
      <button
        className={styles.spreadControl}
        aria-pressed={pinned}
        onClick={() => setPinned(!pinned)}
      >
        <Icon name={pinned ? "close" : "plus"} size={15} />
        {pinned ? "Susun kembali" : "Jelajahi kemasan"}
        <span className={styles.hoverHint}>— hover atau sentuh</span>
      </button>
    </div>
  );
}
