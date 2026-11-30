import { addDays, dateKey, parseKey } from "@/lib/utils";

export default function Heatmap({ activity, weeks = 26 }: { activity: Record<string, number>; weeks?: number }) {
  const end = new Date();
  let start = addDays(end, -(weeks * 7 - 1));
  const lead = (start.getDay() + 6) % 7; // Monday-first rows
  start = addDays(start, -lead);
  const cells: { key: string; v: number; future: boolean }[] = [];
  const todayK = dateKey(end);
  for (let d = start; dateKey(d) <= todayK || cells.length % 7 !== 0; d = addDays(d, 1)) {
    const key = dateKey(d);
    cells.push({ key, v: activity[key] ?? 0, future: key > todayK });
    if (cells.length > 400) break;
  }
  const level = (v: number) => (v <= 0 ? 0 : v === 1 ? 1 : v === 2 ? 2 : v <= 4 ? 3 : 4);
  const active = cells.filter((c) => c.v > 0).length;
  const total = cells.reduce((n, c) => n + c.v, 0);
  return (
    <div>
      <div className="heat" role="img" aria-label={`${total} completed actions over ${active} active days in the last ${weeks} weeks`} style={{ gridTemplateColumns: `repeat(${Math.ceil(cells.length / 7)}, 1fr)` }}>
        {cells.map((c) => (
          <i key={c.key} className="heat__cell" data-l={c.future ? "x" : level(c.v)} title={c.future ? "" : `${c.v} completed · ${parseKey(c.key).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}`} />
        ))}
      </div>
      <div className="heat__legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} className="heat__cell" data-l={l} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
