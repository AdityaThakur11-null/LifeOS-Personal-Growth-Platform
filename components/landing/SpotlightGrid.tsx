"use client";

import type { ReactNode } from "react";

/** Tracks the pointer so each tile can paint a soft light under the cursor (see .spot in landing.css). */
export default function SpotlightGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={className}
      onPointerMove={(e) => {
        const tiles = e.currentTarget.querySelectorAll<HTMLElement>(".spot");
        tiles.forEach((t) => {
          const r = t.getBoundingClientRect();
          t.style.setProperty("--mx", `${e.clientX - r.left}px`);
          t.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
      }}
    >
      {children}
    </div>
  );
}
