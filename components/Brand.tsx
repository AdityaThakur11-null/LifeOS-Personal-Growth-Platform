import Link from "next/link";

export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="brandmark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="bm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ion)" />
          <stop offset="0.6" stopColor="var(--violet)" />
          <stop offset="1" stopColor="var(--mint)" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="13" fill="none" stroke="url(#bm)" strokeWidth="3" strokeLinecap="round" strokeDasharray="62 20" transform="rotate(-70 16 16)" />
      <circle cx="16" cy="16" r="6.5" fill="none" stroke="url(#bm)" strokeWidth="3" strokeLinecap="round" strokeDasharray="22 19" transform="rotate(110 16 16)" />
      <circle cx="16" cy="16" r="1.8" fill="url(#bm)" />
    </svg>
  );
}

export default function Brand({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="brand" aria-label="LifeOS home">
      <BrandMark />
      {!compact && <span className="brand__word">LifeOS</span>}
    </Link>
  );
}
