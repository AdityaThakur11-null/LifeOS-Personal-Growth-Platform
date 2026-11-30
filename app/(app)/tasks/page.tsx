"use client";

import { useMemo, useState } from "react";
import Check from "@/components/Check";
import EmptyState from "@/components/EmptyState";
import Icon from "@/components/Icon";
import PageHeader from "@/components/PageHeader";
import { useWorkspace } from "@/components/Providers";
import { PRIORITY_RANK, taskStats } from "@/lib/metrics";
import type { Priority, Task } from "@/lib/types";
import { cn, relativeDay, todayKey } from "@/lib/utils";

type Filter = "all" | "open" | "done";
const PTONE: Record<Priority, string> = { high: "rose", medium: "ember", low: "ion" };

export default function TasksPage() {
  const { ws, actions } = useWorkspace();
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [due, setDue] = useState("");
  const [goalId, setGoalId] = useState("");
  const [filter, setFilter] = useState<Filter>("open");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const now = todayKey();
  const stats = taskStats(ws.tasks);
  const goalName = (id?: string) => ws.goals.find((g) => g.id === id)?.title;

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return ws.tasks
      .filter((t) => (filter === "all" ? true : filter === "done" ? t.done : !t.done))
      .filter((t) => !query || t.text.toLowerCase().includes(query))
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        const ao = a.due && a.due < now ? 0 : 1;
        const bo = b.due && b.due < now ? 0 : 1;
        if (ao !== bo) return ao - bo;
        if (PRIORITY_RANK[a.priority] !== PRIORITY_RANK[b.priority]) return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        return (a.due ?? "9999").localeCompare(b.due ?? "9999");
      });
  }, [ws.tasks, filter, q, now]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    actions.addTask({ text, priority, due, goalId });
    setText(""); setDue("");
  };

  const save = (t: Task) => {
    if (draft.trim() && draft.trim() !== t.text) actions.updateTask(t.id, { text: draft.trim() });
    setEditing(null);
  };

  return (
    <>
      <PageHeader title="Tasks" subtitle={stats.total ? `${stats.open} open · ${stats.done} done${stats.overdue ? ` · ${stats.overdue} overdue` : ""}` : "Focus on the actions that move you forward."} />

      <form className="tile task-add" onSubmit={add}>
        <input className="input task-add__text" value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs to get done?" aria-label="New task" />
        <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Priority">
          <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <input className="input" type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" />
        {ws.goals.length > 0 && (
          <select className="input" value={goalId} onChange={(e) => setGoalId(e.target.value)} aria-label="Linked goal">
            <option value="">No goal</option>
            {ws.goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
        )}
        <button className="btn btn--primary" type="submit" disabled={!text.trim()}><Icon name="plus" size={17} /> Add</button>
      </form>

      <div className="toolbar">
        <div className="seg" role="tablist" aria-label="Filter tasks">
          {([["open", `Open ${stats.open}`], ["done", `Done ${stats.done}`], ["all", `All ${stats.total}`]] as [Filter, string][]).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={filter === k} className="seg__btn" onClick={() => setFilter(k)}>{label}</button>
          ))}
        </div>
        <label className="search-inline">
          <Icon name="search" size={16} />
          <input className="input input--sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks" aria-label="Search tasks" />
        </label>
        {stats.done > 0 && <button className="btn btn--ghost btn--sm" onClick={actions.clearDone}>Clear completed</button>}
      </div>

      {shown.length ? (
        <ul className="tile tasklist">
          {shown.map((t) => (
            <li key={t.id} className="task" data-done={t.done || undefined}>
              <Check checked={t.done} onChange={() => actions.toggleTask(t.id)} label={`Mark "${t.text}" ${t.done ? "not done" : "done"}`} />
              <div className="task__main">
                {editing === t.id ? (
                  <input className="input input--sm" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => save(t)} onKeyDown={(e) => { if (e.key === "Enter") save(t); if (e.key === "Escape") setEditing(null); }} aria-label="Edit task" />
                ) : (
                  <span className={cn("task__text", t.done && "is-done")}>{t.text}</span>
                )}
                <div className="task__meta">
                  <span className="chip" data-tone={PTONE[t.priority]}>{t.priority}</span>
                  {t.due && <span className="chip" data-tone={!t.done && t.due < now ? "rose" : !t.done && t.due === now ? "ember" : undefined}><Icon name="calendar" size={13} /> {relativeDay(t.due)}</span>}
                  {goalName(t.goalId) && <span className="chip"><Icon name="target" size={13} /> {goalName(t.goalId)}</span>}
                </div>
              </div>
              <div className="task__actions">
                <button className="icon-btn icon-btn--sm" aria-label={`Edit ${t.text}`} onClick={() => { setEditing(t.id); setDraft(t.text); }}><Icon name="pencil" size={15} /></button>
                <button className="icon-btn icon-btn--sm" aria-label={`Delete ${t.text}`} onClick={() => actions.deleteTask(t.id)}><Icon name="trash" size={15} /></button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={filter === "done" ? "circleCheck" : "tasks"}
          title={q ? "No tasks match your search" : filter === "done" ? "Nothing completed yet" : stats.total ? "You’re all caught up" : "No tasks yet"}
          body={q ? "Try a different word." : filter === "done" ? "Finished tasks show up here." : stats.total ? "Add the next step that moves a goal forward." : "Write down the one thing you want to finish today."}
        />
      )}
    </>
  );
}
