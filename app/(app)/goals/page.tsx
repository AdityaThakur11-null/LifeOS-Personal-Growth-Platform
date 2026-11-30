"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import Check from "@/components/Check";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import ProgressBar from "@/components/ProgressBar";
import { useToast, useWorkspace } from "@/components/Providers";
import { goalProgress } from "@/lib/metrics";
import { useIntent } from "@/lib/intent";
import { GOAL_CATEGORIES, type GoalCategory } from "@/lib/types";
import { cn, plural, relativeDay, todayKey, type CSSVars } from "@/lib/utils";

type Filter = "all" | "active" | "done";
const TONE: Record<GoalCategory, string> = { Career: "ion", Learning: "violet", Project: "mint", Health: "ember", Finance: "mint", Personal: "rose" };

export default function GoalsPage() {
  const { ws, actions } = useWorkspace();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [cat, setCat] = useState<"all" | GoalCategory>("all");
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GoalCategory>("Career");
  const [deadline, setDeadline] = useState("");
  const [steps, setSteps] = useState("");
  const [newStep, setNewStep] = useState("");

  useIntent("goal", () => setCreating(true));

  const all = ws.goals;
  const doneCount = all.filter((g) => goalProgress(g) >= 100).length;
  const shown = all
    .filter((g) => (filter === "all" ? true : filter === "done" ? goalProgress(g) >= 100 : goalProgress(g) < 100))
    .filter((g) => cat === "all" || g.category === cat)
    .sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999"));
  const open = all.find((g) => g.id === openId) ?? null;

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    actions.addGoal({ title, category, deadline, milestones: steps.split("\n") });
    toast("Goal added");
    setTitle(""); setDeadline(""); setSteps(""); setCategory("Career");
    setCreating(false);
  };

  return (
    <>
      <PageHeader
        title="Goals"
        subtitle="Turn a big vision into milestones you can finish."
        actions={<button className="btn btn--primary" onClick={() => setCreating(true)}><Icon name="plus" size={17} /> New goal</button>}
      />

      <div className="toolbar">
        <div className="seg" role="tablist" aria-label="Filter goals">
          {([["all", `All ${all.length}`], ["active", `Active ${all.length - doneCount}`], ["done", `Done ${doneCount}`]] as [Filter, string][]).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={filter === k} className="seg__btn" onClick={() => setFilter(k)}>{label}</button>
          ))}
        </div>
        <label className="select-inline">
          <span className="sr-only">Category</span>
          <select className="input input--sm" value={cat} onChange={(e) => setCat(e.target.value as "all" | GoalCategory)}>
            <option value="all">All categories</option>
            {GOAL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {shown.length ? (
        <div className="cards">
          {shown.map((g) => {
            const p = goalProgress(g);
            const late = g.deadline && g.deadline < todayKey() && p < 100;
            return (
              <article key={g.id} className="tile goal-card" data-done={p >= 100 || undefined}>
                <div className="goal-card__top">
                  <span className="chip" data-tone={TONE[g.category]}>{g.category}</span>
                  {g.deadline && <span className="chip" data-tone={late ? "rose" : undefined}><Icon name="calendar" size={13} /> {relativeDay(g.deadline)}</span>}
                </div>
                <h2 className="goal-card__title"><button className="plain-btn" onClick={() => setOpenId(g.id)}>{g.title}</button></h2>
                <ProgressBar value={p} tone={p >= 100 ? "mint" : "ion"} label={`${g.title} progress`} />
                <div className="goal-card__foot">
                  <span className="muted small">{g.milestones.length ? `${g.milestones.filter((m) => m.done).length} of ${plural(g.milestones.length, "milestone")}` : "Manual progress"}</span>
                  <strong>{p}%</strong>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon="target"
          title={all.length ? "No goals match these filters" : "No goals yet"}
          body={all.length ? "Try a different filter or category." : "A goal with a date and a few milestones is the fastest way to get moving."}
          action={all.length ? undefined : <button className="btn btn--primary" onClick={() => setCreating(true)}><Icon name="plus" size={16} /> Add your first goal</button>}
        />
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New goal" description="Make it specific enough that you would know when it is done.">
        <form className="stack" onSubmit={create}>
          <label className="field">
            <span className="field__label">Goal</span>
            <input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Land a junior developer role" />
          </label>
          <div className="row">
            <label className="field grow">
              <span className="field__label">Category</span>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value as GoalCategory)}>
                {GOAL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="field grow">
              <span className="field__label">Target date <em>(optional)</em></span>
              <input className="input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </label>
          </div>
          <label className="field">
            <span className="field__label">Milestones <em>(optional, one per line)</em></span>
            <textarea className="input" rows={4} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={"Build a portfolio\nFinish 3 mock interviews"} />
          </label>
          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setCreating(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={!title.trim()}>Add goal</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!open} onClose={() => setOpenId(null)} title={open?.title ?? "Goal"} variant="wide">
        {open && (
          <div className="stack">
            <div className="row">
              <label className="field grow">
                <span className="field__label">Title</span>
                <input className="input" value={open.title} onChange={(e) => actions.updateGoal(open.id, { title: e.target.value })} />
              </label>
              <label className="field">
                <span className="field__label">Category</span>
                <select className="input" value={open.category} onChange={(e) => actions.updateGoal(open.id, { category: e.target.value as GoalCategory })}>
                  {GOAL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="field">
                <span className="field__label">Target date</span>
                <input className="input" type="date" value={open.deadline ?? ""} onChange={(e) => actions.updateGoal(open.id, { deadline: e.target.value || undefined })} />
              </label>
            </div>

            <div>
              <div className="goal-card__foot"><span className="field__label">Progress</span><strong>{goalProgress(open)}%</strong></div>
              <ProgressBar value={goalProgress(open)} label="Goal progress" />
            </div>

            {open.milestones.length === 0 && (
              <label className="field">
                <span className="field__label">Set progress manually, or add milestones below to track it automatically</span>
                <input className="range" type="range" min={0} max={100} value={open.progress} style={{ "--v": open.progress } as CSSVars} onChange={(e) => actions.updateGoal(open.id, { progress: Number(e.target.value) })} />
              </label>
            )}

            <ul className="list">
              {open.milestones.map((m) => (
                <li key={m.id} className="list__row">
                  <Check checked={m.done} onChange={() => actions.toggleMilestone(open.id, m.id)} label={`Mark "${m.text}" done`} />
                  <span className={cn("list__text", m.done && "is-done")}>{m.text}</span>
                  <button className="icon-btn icon-btn--sm" aria-label={`Remove milestone ${m.text}`} onClick={() => actions.removeMilestone(open.id, m.id)}><Icon name="x" size={15} /></button>
                </li>
              ))}
            </ul>
            <form className="inline-add" onSubmit={(e) => { e.preventDefault(); actions.addMilestone(open.id, newStep); setNewStep(""); }}>
              <input className="input" value={newStep} onChange={(e) => setNewStep(e.target.value)} placeholder="Add a milestone" aria-label="New milestone" />
              <button className="btn btn--ghost" type="submit" disabled={!newStep.trim()}><Icon name="plus" size={16} /> Add</button>
            </form>

            <div className="dialog__actions dialog__actions--split">
              <button className="btn btn--danger" onClick={() => { actions.deleteGoal(open.id); setOpenId(null); }}><Icon name="trash" size={16} /> Delete goal</button>
              <button className="btn btn--primary" onClick={() => setOpenId(null)}>Done</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
