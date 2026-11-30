"use client";

import { useMemo, useState } from "react";
import EmptyState from "@/components/EmptyState";
import Icon from "@/components/Icon";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import ProgressBar from "@/components/ProgressBar";
import Radar from "@/components/Radar";
import { useToast, useWorkspace } from "@/components/Providers";
import { useIntent } from "@/lib/intent";
import { getTrack } from "@/lib/templates";
import { clamp, type CSSVars } from "@/lib/utils";

type Sort = "gap" | "level" | "name";

export default function SkillsPage() {
  const { ws, actions } = useWorkspace();
  const toast = useToast();
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState<Sort>("gap");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Engineering");
  const [level, setLevel] = useState(20);
  const [target, setTarget] = useState(80);

  useIntent("skill", () => setAdding(true));

  const cats = useMemo(() => ["All", ...Array.from(new Set(ws.skills.map((s) => s.category)))], [ws.skills]);
  const list = ws.skills
    .filter((s) => cat === "All" || s.category === cat)
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "level" ? b.level - a.level : b.target - b.level - (a.target - a.level)));
  const gaps = [...ws.skills].filter((s) => s.level < s.target).sort((a, b) => b.target - b.level - (a.target - a.level));
  const track = getTrack(ws.profile.trackId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    actions.addSkill({ name: name.trim(), category: category.trim() || "General", level, target: Math.max(level, target) });
    toast("Skill added");
    setName(""); setLevel(20); setTarget(80);
    setAdding(false);
  };

  return (
    <>
      <PageHeader
        title="Skills"
        subtitle="Rate where you are, set where you need to be, and see the gap."
        actions={<button className="btn btn--primary" onClick={() => setAdding(true)}><Icon name="plus" size={17} /> Add skill</button>}
      />

      {ws.skills.length === 0 ? (
        <EmptyState
          icon="brain"
          title="No skills tracked yet"
          body={`Start from the usual ${track.name} skills, or add your own.`}
          action={
            <div className="row row--center">
              <button className="btn btn--primary" onClick={() => { actions.addSkills(track.skills.map((s) => ({ ...s, level: 10 }))); toast(`Added ${track.skills.length} skills`); }}>
                <Icon name="wand" size={16} /> Add {track.name} skills
              </button>
              <button className="btn btn--ghost" onClick={() => setAdding(true)}>Add my own</button>
            </div>
          }
        />
      ) : (
        <div className="split">
          <aside className="tile radar-tile" aria-label="Skill overview">
            <h2 className="tile__title">Skill shape</h2>
            <p className="muted small">Solid line is your level. Dashed line is your target.</p>
            <Radar skills={ws.skills} />
            {gaps[0] && (
              <div className="insight">
                <Icon name="lightbulb" size={18} />
                <p>Biggest gap: <strong>{gaps[0].name}</strong>, {gaps[0].target - gaps[0].level} points from target. Spend your next study session here.</p>
              </div>
            )}
          </aside>

          <section aria-label="Skill list">
            <div className="toolbar">
              <div className="chips" role="group" aria-label="Filter by category">
                {cats.map((c) => <button key={c} className="chip chip--btn" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
              </div>
              <label className="select-inline">
                <span className="sr-only">Sort skills</span>
                <select className="input input--sm" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="gap">Biggest gap</option>
                  <option value="level">Highest level</option>
                  <option value="name">Name</option>
                </select>
              </label>
            </div>
            <div className="skill-list">
              {list.map((s) => {
                const gap = s.target - s.level;
                return (
                  <article key={s.id} className="tile skill">
                    <div className="skill__top">
                      <div>
                        <h3 className="skill__name">{s.name}</h3>
                        <span className="muted small">{s.category}</span>
                      </div>
                      <div className="skill__nums">
                        <strong>{s.level}%</strong>
                        <span className="chip" data-tone={gap <= 0 ? "mint" : gap > 30 ? "rose" : "ember"}>{gap <= 0 ? "Target met" : `${gap} to go`}</span>
                      </div>
                    </div>
                    <ProgressBar value={s.level} marker={s.target} tone={gap <= 0 ? "mint" : "violet"} label={`${s.name} level`} />
                    <div className="skill__ctl">
                      <label className="field grow">
                        <span className="sr-only">{s.name} level</span>
                        <input className="range" type="range" min={0} max={100} value={s.level} style={{ "--v": s.level } as CSSVars} onChange={(e) => actions.updateSkill(s.id, { level: Number(e.target.value) })} />
                      </label>
                      <label className="target">
                        <span>Target</span>
                        <input className="input input--sm" type="number" min={1} max={100} value={s.target} onChange={(e) => actions.updateSkill(s.id, { target: clamp(Number(e.target.value) || 1, 1, 100) })} aria-label={`${s.name} target`} />
                      </label>
                      <button className="icon-btn icon-btn--sm" aria-label={`Delete ${s.name}`} onClick={() => actions.deleteSkill(s.id)}><Icon name="trash" size={16} /></button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a skill">
        <form className="stack" onSubmit={submit}>
          <label className="field">
            <span className="field__label">Skill</span>
            <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="TypeScript" />
          </label>
          <label className="field">
            <span className="field__label">Category</span>
            <input className="input" list="skill-cats" value={category} onChange={(e) => setCategory(e.target.value)} />
            <datalist id="skill-cats">{cats.filter((c) => c !== "All").map((c) => <option key={c} value={c} />)}</datalist>
          </label>
          <div className="row">
            <label className="field grow">
              <span className="field__label">Current level: {level}%</span>
              <input className="range" type="range" min={0} max={100} value={level} style={{ "--v": level } as CSSVars} onChange={(e) => setLevel(Number(e.target.value))} />
            </label>
            <label className="field grow">
              <span className="field__label">Target: {target}%</span>
              <input className="range" type="range" min={1} max={100} value={target} style={{ "--v": target } as CSSVars} onChange={(e) => setTarget(Number(e.target.value))} />
            </label>
          </div>
          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setAdding(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={!name.trim()}>Add skill</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
