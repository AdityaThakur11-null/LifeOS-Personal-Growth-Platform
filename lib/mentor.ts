import type { Workspace } from "./types";
import { currentStageIndex, focusTasks, goalProgress, metrics, skillProgress, streakOf, taskStats } from "./metrics";
import { relativeDay, firstName } from "./utils";

/** Plain-text summary of the workspace. Used by the local coach and sent as context to the AI API. */
export function snapshotText(ws: Workspace) {
  const m = metrics(ws);
  const t = taskStats(ws.tasks);
  const stage = ws.roadmap[currentStageIndex(ws.roadmap)];
  const gaps = [...ws.skills].sort((a, b) => b.target - b.level - (a.target - a.level)).slice(0, 3);
  return [
    `Name: ${ws.profile.name}. Target career: ${ws.profile.career}. Studying: ${ws.profile.study || "n/a"}. Hours per day: ${ws.profile.hoursPerDay}.`,
    `Overall progress ${m.overall}%. Goals ${m.goals}%, skills ${m.skills}%, roadmap ${m.roadmap}%, tasks ${m.tasks}%. Streak: ${streakOf(ws.activity)} days.`,
    `Goals: ${ws.goals.map((g) => `${g.title} (${goalProgress(g)}%)`).join("; ") || "none"}.`,
    `Biggest skill gaps: ${gaps.map((s) => `${s.name} ${s.level}/${s.target}`).join("; ") || "none"}.`,
    `Roadmap focus: ${stage ? stage.title : "all stages complete"}.`,
    `Open tasks: ${t.open} (${t.overdue} overdue, ${t.dueToday} due today). Top: ${focusTasks(ws.tasks, 3).map((x) => x.text).join("; ") || "none"}.`,
    `Projects: ${ws.projects.map((p) => `${p.name} [${p.status}, ${p.progress}%]`).join("; ") || "none"}.`,
  ].join("\n");
}

export const SUGGESTIONS = [
  "What should I focus on today?",
  "Where are my biggest skill gaps?",
  "I'm feeling stuck. Help me restart.",
  "How is my progress this week?",
];

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

/** Rule-based coach that answers from the user's own data. Works offline with no API key. */
export function localMentor(prompt: string, ws: Workspace): string {
  const q = prompt.toLowerCase();
  const name = firstName(ws.profile.name);
  const m = metrics(ws);
  const t = taskStats(ws.tasks);
  const streak = streakOf(ws.activity);
  const top = focusTasks(ws.tasks, 3);
  const gaps = [...ws.skills].filter((s) => s.level < s.target).sort((a, b) => b.target - b.level - (a.target - a.level));
  const stage = ws.roadmap[currentStageIndex(ws.roadmap)];
  const budget = Math.max(1, ws.profile.hoursPerDay);

  if (has(q, "stuck", "unmotivated", "motivat", "lazy", "overwhelm", "tired", "burn", "procrastinat")) {
    const tiny = top[0]?.text ?? "the smallest task on your list";
    return `That feeling is common, ${name}, and it usually means the next step is too big, not that you are failing.\n\n**A 10-minute restart**\n- Pick one thing: ${tiny}.\n- Set a timer for 10 minutes and stop when it rings. Stopping is allowed.\n- Mark it done so your streak keeps going (${streak ? `you are on ${streak} days` : "today could be day 1"}).\n\nMomentum comes after starting, not before. What is the smallest version of that task?`;
  }
  if (has(q, "today", "focus", "priorit", "plan my", "what should i do", "next")) {
    if (!top.length) return `Your task list is clear, ${name}. Good moment to pull the next step from your roadmap${stage ? `: **${stage.title}**` : ""}, then add it as a task.`;
    const lines = top.map((x, i) => `- ${x.text}${x.due ? ` (${relativeDay(x.due)})` : ""}`).join("\n");
    return `Here is a focused plan for today. You said you have about ${budget}h.\n\n${lines}\n\n${t.overdue ? `You have **${t.overdue} overdue** - clear those first so they stop draining attention. ` : ""}Do the first one before anything else.`;
  }
  if (has(q, "skill", "learn", "gap", "improve", "weak")) {
    if (!gaps.length) return "You have reached every skill target you set. Raise a target or add a new skill to keep growing.";
    const g = gaps.slice(0, 3).map((s) => `- **${s.name}**: ${s.level}% now, target ${s.target}% (gap ${s.target - s.level})`).join("\n");
    return `Your biggest gaps right now:\n\n${g}\n\nStart with **${gaps[0].name}**. Practise it in short daily sessions and build one small project that uses it - proof beats study hours.`;
  }
  if (has(q, "progress", "how am i", "summary", "week", "doing")) {
    return `Here is where you stand, ${name}:\n\n- Overall trajectory: **${m.overall}%**\n- Goals ${m.goals}% - skills ${m.skills}% - roadmap ${m.roadmap}%\n- ${t.done} of ${t.total} tasks done${t.overdue ? `, ${t.overdue} overdue` : ""}\n- Streak: **${streak} ${streak === 1 ? "day" : "days"}**\n\n${m.overall >= 60 ? "You are past the halfway line. Keep the daily habit." : "Keep stacking small wins; consistency beats intensity."}`;
  }
  if (has(q, "roadmap", "stage", "path")) {
    return stage
      ? `Your current roadmap stage is **${stage.title}** - ${stage.description}\n\nRemaining items:\n${stage.items.filter((i) => !i.done).map((i) => `- ${i.text}`).join("\n")}\n\nFinish these before opening the next stage.`
      : "Every roadmap stage is complete. Time to design the next chapter - add a new stage or pick a new track in the Roadmap page.";
  }
  if (has(q, "project", "portfolio", "build")) {
    const active = ws.projects.filter((p) => p.status === "building").sort((a, b) => b.progress - a.progress)[0];
    return active
      ? `**${active.name}** is your most advanced active project (${active.progress}%). Finishing and shipping it will teach you more than starting a new one.\n\n- Define what "shipped" means in one sentence\n- List the 3 remaining pieces\n- Put one of them in today's tasks`
      : "You have no project in progress. Pick a small idea you can ship in two weeks and move it to Building.";
  }
  if (has(q, "goal", "deadline")) {
    const g = [...ws.goals].filter((x) => goalProgress(x) < 100).sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999"))[0];
    return g ? `Your next goal to move is **${g.title}** (${goalProgress(g)}%${g.deadline ? `, due ${relativeDay(g.deadline).toLowerCase()}` : ""}). Break it into milestones you can finish in a week, then turn the first one into a task.` : "You have no open goals. Add one with a clear finish line and a date.";
  }
  if (has(q, "hello", "hi", "hey", "thanks", "thank")) return `Hi ${name}! Ask me what to focus on today, where your skill gaps are, or how your progress looks.`;
  return `I can help with your plan, ${name}. Try asking:\n\n- What should I focus on today?\n- Where are my biggest skill gaps?\n- How is my progress this week?\n\nRight now your top priority looks like **${top[0]?.text ?? stage?.title ?? "adding your first goal"}**.`;
}
