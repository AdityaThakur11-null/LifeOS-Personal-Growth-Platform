import type { Goal, RoadmapStage, Skill, Task, Workspace } from "./types";
import { addDays, clamp, dateKey, todayKey } from "./utils";

export const goalProgress = (g: Goal) =>
  g.milestones.length ? Math.round((g.milestones.filter((m) => m.done).length / g.milestones.length) * 100) : clamp(g.progress);

export const skillProgress = (s: Skill) => clamp(Math.round((s.level / Math.max(1, s.target)) * 100));

export const stageProgress = (s: RoadmapStage) =>
  s.items.length ? Math.round((s.items.filter((i) => i.done).length / s.items.length) * 100) : 0;

export const roadmapProgress = (stages: RoadmapStage[]) => {
  const total = stages.reduce((n, s) => n + s.items.length, 0);
  if (!total) return 0;
  const done = stages.reduce((n, s) => n + s.items.filter((i) => i.done).length, 0);
  return Math.round((done / total) * 100);
};

/** Index of the first stage that is not finished, or -1 when every stage is complete. */
export const currentStageIndex = (stages: RoadmapStage[]) =>
  stages.findIndex((s) => !s.items.length || s.items.some((i) => !i.done));

export const avg = (nums: number[]) => (nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : 0);

export function taskStats(tasks: Task[], now = todayKey()) {
  const open = tasks.filter((t) => !t.done);
  return {
    total: tasks.length,
    open: open.length,
    done: tasks.length - open.length,
    overdue: open.filter((t) => t.due && t.due < now).length,
    dueToday: open.filter((t) => t.due === now).length,
    pct: tasks.length ? Math.round(((tasks.length - open.length) / tasks.length) * 100) : 0,
  };
}

export function metrics(ws: Workspace) {
  const goals = avg(ws.goals.map(goalProgress));
  const skills = avg(ws.skills.map(skillProgress));
  const roadmap = roadmapProgress(ws.roadmap);
  const tasks = taskStats(ws.tasks).pct;
  const parts = [
    ws.goals.length ? goals : null,
    ws.skills.length ? skills : null,
    ws.roadmap.length ? roadmap : null,
    ws.tasks.length ? tasks : null,
  ].filter((n): n is number => n !== null);
  return { goals, skills, roadmap, tasks, overall: avg(parts) };
}

/** Consecutive active days ending today (or yesterday if today has no activity yet). */
export function streakOf(activity: Record<string, number>) {
  let cursor = new Date();
  if (!(activity[dateKey(cursor)] > 0)) cursor = addDays(cursor, -1);
  let n = 0;
  while (activity[dateKey(cursor)] > 0) {
    n += 1;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export function bestStreak(activity: Record<string, number>) {
  const keys = Object.keys(activity).filter((k) => activity[k] > 0).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of keys) {
    if (prev && dateKey(addDays(new Date(prev + "T00:00:00"), 1)) === k) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

export function lastDays(n: number) {
  const out: { key: string; label: string; date: Date }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(new Date(), -i);
    out.push({ key: dateKey(d), label: d.toLocaleDateString(undefined, { weekday: "short" }), date: d });
  }
  return out;
}

export const PRIORITY_RANK = { high: 0, medium: 1, low: 2 } as const;

/** Open tasks ordered by what deserves attention first. */
export function focusTasks(tasks: Task[], limit = 5, now = todayKey()) {
  return tasks
    .filter((t) => !t.done)
    .sort((a, b) => {
      const ao = a.due && a.due < now ? 0 : 1;
      const bo = b.due && b.due < now ? 0 : 1;
      if (ao !== bo) return ao - bo;
      const ad = a.due === now ? 0 : 1;
      const bd = b.due === now ? 0 : 1;
      if (ad !== bd) return ad - bd;
      if (PRIORITY_RANK[a.priority] !== PRIORITY_RANK[b.priority]) return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      return (a.due ?? "9999").localeCompare(b.due ?? "9999");
    })
    .slice(0, limit);
}
