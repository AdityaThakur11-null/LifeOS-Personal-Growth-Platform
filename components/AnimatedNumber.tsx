"use client";

import { useEffect, useRef, useState } from "react";

export default function AnimatedNumber({ value, suffix = "", duration = 900 }: { value: number; suffix?: string; duration?: number }) {
  const [n, setN] = useState(0);
  const cur = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cur.current = value;
      setN(value);
      return;
    }
    const from = cur.current;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      cur.current = Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3)));
      setN(cur.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <span className="num">
      {n}
      {suffix}
    </span>
  );
}
