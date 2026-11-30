"use client";

import Link from "next/link";
import { useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import BarChart from "@/components/BarChart";
import Check from "@/components/Check";
import Heatmap from "@/components/Heatmap";
import Icon from "@/components/Icon";
import OrbitRings from "@/components/OrbitRings";
import PageHeader from "@/components/PageHeader";
import ProgressBar from "@/components/ProgressBar";
import { useToast, useWorkspace } from "@/components/Providers";
import { bestStreak, currentStageIndex, focusTasks, goalProgress, lastDays, metrics, stageProgress, streakOf, taskStats } from "@/lib/metrics";
import { firstName, greeting, plural, relativeDay, todayKey } from "@/lib/utils";

export default function DashboardPage() {
  const { ws, actions } = useWorkspace();
  const toast = useToast();
  const [quick, setQuick] = useState("");

  const m = metrics(ws);
  const t = taskStats(ws.tasks);
  const streak = streakOf(ws.activity);
  const focus = focusTasks(ws.tasks, 5);
  const days = lastDays(7);
  const week = days.map((d) => ({ label: d.label.slice(0, 3), value: ws.activity[d.key] ?? 0 }));
  const weekTotal = week.reduce((n, d) => n + d.value, 0);
  const stageIdx = currentStageIndex(ws.roadmap);
  const stage = ws.roadmap[stageIdx];
  const completedTasks = ws.tasks.filter((task) => task.done).length;
  const completedMilestones = ws.goals.reduce((count, goal) => count + goal.milestones.filter((milestone) => milestone.done).length, 0);
  const completedRoadmapSteps = ws.roadmap.reduce((count, roadmapStage) => count + roadmapStage.items.filter((item) => item.done).length, 0);
  const completedActions = completedTasks + completedMilestones + completedRoadmapSteps;
  const goals = ws.goals.filter((g) => goalProgress(g) < 100).slice(0, 4);
  const fresh = !ws.goals.length && !ws.skills.length && !ws.tasks.length;

  const headline = fresh
    ? "Let’s set up your first week."
    : m.overall >= 75
      ? "You’re closing in on your goal."
      : m.overall >= 40
        ? "You’re making real progress."
        : "Small steps add up fast.";

  return (
    <>
      <PageHeader title={`${greeting()}, ${firstName(ws.profile.name)}`} subtitle={headline} />

      {fresh && (
        <section className="tile onboard" aria-label="Get started">
          <div>
            <h2 className="tile__title">Start with three things</h2>
            <p className="muted">Your dashboard fills in as you add them. Or load sample data to see how everything connects.</p>
          </div>
          <ol className="onboard__steps">
            <li><Link href="/goals">Add a goal you care about</Link></li>
            <li><Link href="/skills">List the skills you want to grow</Link></li>
            <li><Link href="/tasks">Write down today’s first task</Link></li>
          </ol>
          <button className="btn btn--ghost" onClick={() => { actions.loadSample(); toast("Sample data loaded"); }}>
            <Icon name="wand" size={16} /> Load sample data
          </button>
        </section>
      )}

      <div className="bento">
        <section className="tile hero-tile" aria-label="Overall trajectory">
          <div className="hero-tile__text">
            <div className="trajectory-heading">
              <h2 className="tile__title">Your trajectory</h2>
              <div className="trajectory-score" aria-label={`${m.overall}% overall` }>
                <strong><AnimatedNumber value={m.overall} suffix="%" /></strong>
                <span>overall</span>
              </div>
            </div>
            <p className="muted">
              {t.overdue > 0
                ? `${plural(t.overdue, "task")} overdue. Clear ${t.overdue === 1 ? "it" : "them"} first.`
                : t.open > 0
                  ? `${plural(t.open, "open task")}${t.dueToday ? `, ${t.dueToday} due today` : ""}.`
                  : "Nothing waiting. Plan your next step."}
            </p>
            <ul className="legend">
              {[
                ["Goals", m.goals, "ion"],
                ["Skills", m.skills, "violet"],
                ["Roadmap", m.roadmap, "mint"],
                ["Tasks", m.tasks, "ember"],
              ].map(([label, value, tone]) => (
                <li key={label as string} data-tone={tone as string}>
                  <i className="legend__dot" />
                  <span>{label}</span>
                  <strong>{value}%</strong>
                </li>
              ))}
            </ul>
            <div className="row">
              <Link href="/tasks" className="btn btn--primary btn--sm">Plan today</Link>
              <Link href="/mentor" className="btn btn--ghost btn--sm"><Icon name="bot" size={16} /> Ask the mentor</Link>
            </div>
          </div>
          <div className="hero-tile__viz">
            <OrbitRings
              data={[
                { label: "Goals", value: m.goals, tone: "ion" },
                { label: "Skills", value: m.skills, tone: "violet" },
                { label: "Roadmap", value: m.roadmap, tone: "mint" },
                { label: "Tasks", value: m.tasks, tone: "ember" },
              ]}
            />
          </div>
        </section>

        <section className="tile focus-tile" aria-label="Today’s focus">
          <div className="tile__head">
            <h2 className="tile__title">Today’s focus</h2>
            <Link href="/tasks" className="link-sm">All tasks <Icon name="arrowRight" size={14} /></Link>
          </div>
          {focus.length ? (
            <ul className="list">
              {focus.map((task) => (
                <li key={task.id} className="list__row">
                  <Check checked={task.done} onChange={() => actions.toggleTask(task.id)} label={`Mark "${task.text}" done`} />
                  <span className="list__text">{task.text}</span>
                  {task.due && <span className="chip" data-tone={task.due < todayKey() ? "rose" : task.due === todayKey() ? "ember" : undefined}>{relativeDay(task.due)}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">All clear. Add something below to keep your streak going.</p>
          )}
          <form className="inline-add" onSubmit={(e) => { e.preventDefault(); if (!quick.trim()) return; actions.addTask({ text: quick }); setQuick(""); }}>
            <input className="input" value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Add a task and press Enter" aria-label="Add a task" />
            <button className="btn btn--ghost" type="submit" disabled={!quick.trim()} aria-label="Add task"><Icon name="plus" size={18} /></button>
          </form>
        </section>

        <section className="tile stat-tile" aria-label="Streak">
          <span className="stat__icon" data-tone="ember"><Icon name="flame" size={20} /></span>
          <strong className="stat__value"><AnimatedNumber value={streak} /></strong>
          <span className="stat__label">day streak</span>
          <span className="stat__sub">Best: {Math.max(streak, bestStreak(ws.activity))}</span>
        </section>
        <section className="tile stat-tile" aria-label="Open tasks">
          <span className="stat__icon" data-tone="ion"><Icon name="tasks" size={20} /></span>
          <strong className="stat__value"><AnimatedNumber value={t.open} /></strong>
          <span className="stat__label">open tasks</span>
          <span className="stat__sub">{t.done} completed</span>
        </section>
        <section className="tile stat-tile" aria-label="Skills">
          <span className="stat__icon" data-tone="violet"><Icon name="brain" size={20} /></span>
          <strong className="stat__value"><AnimatedNumber value={ws.skills.length} /></strong>
          <span className="stat__label">skills tracked</span>
          <span className="stat__sub">{m.skills}% of targets</span>
        </section>
        <section className="tile stat-tile" aria-label="Projects">
          <span className="stat__icon" data-tone="mint"><Icon name="rocket" size={20} /></span>
          <strong className="stat__value"><AnimatedNumber value={ws.projects.filter((p) => p.status === "shipped").length} /></strong>
          <span className="stat__label">projects shipped</span>
          <span className="stat__sub">{ws.projects.filter((p) => p.status === "building").length} in progress</span>
        </section>

        <section className="tile week-tile" aria-label="This week">
          <div className="tile__head">
            <h2 className="tile__title">This week</h2>
            <span className="muted small">{plural(weekTotal, "action")} done</span>
          </div>
          <BarChart data={week} todayIndex={6} />
        </section>

        <section className="tile heat-tile" aria-label="Activity">
          <div className="tile__head">
            <h2 className="tile__title">Consistency</h2>
            <span className="muted small">{plural(completedActions, "completed action")} overall</span>
          </div>
          <div className="consistency-breakdown" aria-label="Completed actions breakdown">
            <div><strong>{completedTasks}</strong><span>Tasks</span></div>
            <div><strong>{completedMilestones}</strong><span>Milestones</span></div>
            <div><strong>{completedRoadmapSteps}</strong><span>Roadmap steps</span></div>
          </div>
          <Heatmap activity={ws.activity} />
        </section>

        <section className="tile next-tile" aria-label="Next milestone">
          <div className="tile__head">
            <h2 className="tile__title">Roadmap focus</h2>
            <Link href="/roadmap" className="link-sm">Open <Icon name="arrowRight" size={14} /></Link>
          </div>
          {stage ? (
            <>
              <h3 className="next__name">{stage.title}</h3>
              <p className="muted">{stage.description}</p>
              <ProgressBar value={stageProgress(stage)} tone="mint" label={`${stage.title} progress`} />
              <ul className="list list--compact">
                {stage.items.filter((i) => !i.done).slice(0, 3).map((i) => (
                  <li key={i.id} className="list__row">
                    <Check checked={false} onChange={() => actions.toggleRoadmapItem(stage.id, i.id)} label={`Mark "${i.text}" done`} />
                    <span className="list__text">{i.text}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="muted">{ws.roadmap.length ? "Every stage is complete. Add a new stage to keep going." : "No roadmap yet. Pick a track on the Roadmap page."}</p>
          )}
        </section>

        <section className="tile goals-tile" aria-label="Goals in motion">
          <div className="tile__head">
            <h2 className="tile__title">Goals in motion</h2>
            <Link href="/goals" className="link-sm">All goals <Icon name="arrowRight" size={14} /></Link>
          </div>
          {goals.length ? (
            <ul className="goal-lines">
              {goals.map((g) => (
                <li key={g.id}>
                  <div className="goal-lines__top">
                    <span>{g.title}</span>
                    <strong>{goalProgress(g)}%</strong>
                  </div>
                  <ProgressBar value={goalProgress(g)} label={g.title} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No open goals. <Link href="/goals" className="inline-link">Add one</Link> with a clear finish line.</p>
          )}
        </section>
      </div>
    </>
  );
}
