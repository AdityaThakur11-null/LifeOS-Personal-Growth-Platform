import type { CSSVars } from "@/lib/utils";

export default function BarChart({ data, todayIndex }: { data: { label: string; value: number }[]; todayIndex: number }) {
  const max = Math.max(3, ...data.map((d) => d.value));
  return (
    <div className="bars" role="img" aria-label={`Completed per day: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}>
      {data.map((d, i) => (
        <div key={i} className="bars__col" data-today={i === todayIndex || undefined}>
          <span className="bars__val">{d.value || ""}</span>
          <span className="bars__bar" style={{ "--h": (d.value / max) * 100, "--i": i } as CSSVars} />
          <span className="bars__lbl">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
