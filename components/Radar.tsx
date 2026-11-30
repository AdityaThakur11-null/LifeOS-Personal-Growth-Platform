import type { Skill } from "@/lib/types";

const W = 320;
const H = 280;
const CX = W / 2;
const CY = H / 2 + 4;
const R = 92;

export default function Radar({ skills }: { skills: Skill[] }) {
  const list = [...skills].sort((a, b) => b.level - a.level).slice(0, 8);
  if (list.length < 3) return <p className="muted small">Add at least 3 skills to see your skill shape.</p>;
  const pt = (i: number, v: number, extra = 0) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / list.length;
    const r = (R * v) / 100 + extra;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r, Math.cos(a)] as const;
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).slice(0, 2).map((n) => n.toFixed(1)).join(",")).join(" ");
  return (
    <svg className="radar" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Skill radar: ${list.map((s) => `${s.name} ${s.level}%`).join(", ")}`}>
      {[25, 50, 75, 100].map((ring) => (
        <polygon key={ring} className="radar__ring" points={poly(list.map(() => ring))} />
      ))}
      {list.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} className="radar__axis" x1={CX} y1={CY} x2={x} y2={y} />;
      })}
      <polygon className="radar__target" points={poly(list.map((s) => s.target))} />
      <polygon className="radar__shape" points={poly(list.map((s) => s.level))} />
      {list.map((s, i) => {
        const [x, y] = pt(i, s.level);
        return <circle key={s.id} className="radar__dot" cx={x} cy={y} r="3.5" />;
      })}
      {list.map((s, i) => {
        const [x, y, c] = pt(i, 100, 14);
        const name = s.name.length > 14 ? s.name.slice(0, 13) + "…" : s.name;
        return (
          <text key={s.id} className="radar__label" x={x} y={y + 4} textAnchor={c > 0.3 ? "start" : c < -0.3 ? "end" : "middle"}>
            {name}
          </text>
        );
      })}
    </svg>
  );
}
