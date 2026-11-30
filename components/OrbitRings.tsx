"use client";

import { useEffect, useState, type ReactNode } from "react";
import { clamp } from "@/lib/utils";
import type { Tone } from "./ProgressBar";

export interface RingDatum {
  label: string;
  value: number;
  tone: Tone;
}

/** Concentric progress rings. The outer ring is the first datum. */
export default function OrbitRings({ data, size = 260, children }: { data: RingDatum[]; size?: number; children?: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const desc = data.map((d) => `${d.label} ${d.value}%`).join(", ");
  return (
    <div className="orbit" style={{ width: size, height: size }}>
      <svg viewBox="0 0 220 220" role="img" aria-label={`Progress rings: ${desc}`}>
        {data.map((d, i) => {
          const r = 98 - i * 20;
          const c = 2 * Math.PI * r;
          const offset = c * (1 - (on ? clamp(d.value) : 0) / 100);
          return (
            <g key={d.label} className="orbit__ring" data-tone={d.tone}>
              <circle className="orbit__track" cx="110" cy="110" r={r} />
              <circle className="orbit__arc" cx="110" cy="110" r={r} strokeDasharray={c} strokeDashoffset={offset} transform="rotate(-90 110 110)" style={{ transitionDelay: `${i * 140}ms` }} />
            </g>
          );
        })}
      </svg>
      <div className="orbit__center">{children}</div>
    </div>
  );
}
