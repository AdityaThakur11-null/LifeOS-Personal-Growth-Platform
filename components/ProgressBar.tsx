import { clamp, type CSSVars } from "@/lib/utils";

export type Tone = "ion" | "violet" | "mint" | "ember" | "rose";

export default function ProgressBar({ value, tone = "ion", label, marker }: { value: number; tone?: Tone; label?: string; marker?: number }) {
  const v = clamp(Math.round(value));
  return (
    <div className="bar" data-tone={tone} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Progress"} style={{ "--v": v, "--m": marker } as CSSVars}>
      <span className="bar__fill" />
      {marker !== undefined && <span className="bar__marker" />}
    </div>
  );
}
