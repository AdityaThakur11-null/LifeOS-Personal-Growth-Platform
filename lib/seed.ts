import type { RoadmapStage, Workspace } from "./types";
import { getTrack } from "./templates";
import { addDays, dateKey, uid } from "./utils";

export function buildRoadmap(trackId: string): RoadmapStage[] {
  return getTrack(trackId).stages.map((s) => ({
    id: uid("stage"),
    title: s.title,
    description: s.description,
    items: s.items.map((text) => ({ id: uid("ri"), text, done: false })),
  }));
}

export function emptyWorkspace(name: string, trackId = "software"): Workspace {
  const track = getTrack(trackId);
  const today = dateKey(new Date());
  return {
    version: 2,
    profile: { name, career: track.name, study: "", hoursPerDay: 2, bio: "", trackId: track.id },
    goals: [],
    skills: [],
    tasks: [
      { id: uid("t"), text: "Write down your main goal", done: false, priority: "high", due: today, createdAt: today },
      { id: uid("t"), text: "Choose one skill to improve", done: false, priority: "medium", due: today, createdAt: today },
      { id: uid("t"), text: "Plan one small step for today", done: false, priority: "medium", due: today, createdAt: today },
    ],
    roadmap: buildRoadmap(track.id),
    projects: [],
    activity: {},
    chat: [],
  };
}

/** Deterministic pseudo-random so the sample heatmap looks the same on every load. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function sampleContent(name: string, trackId = "software"): Workspace {
  const now = new Date();
  const day = (n: number) => dateKey(addDays(now, n));
  const ws = emptyWorkspace(name, trackId);
  ws.profile.study = "Computer Science";
  ws.profile.bio = "Building a career one focused day at a time.";
  ws.profile.targetDate = day(240);

  const g1 = uid("g");
  const g2 = uid("g");
  ws.goals = [
    {
      id: g1, title: "Become a full-stack developer", category: "Career", progress: 0, deadline: day(240), createdAt: day(-60),
      milestones: [
        { id: uid("m"), text: "Finish the frontend track", done: true },
        { id: uid("m"), text: "Build a REST API with auth", done: true },
        { id: uid("m"), text: "Deploy a full-stack project", done: false },
        { id: uid("m"), text: "Add tests and CI", done: false },
        { id: uid("m"), text: "Publish a case study", done: false },
      ],
    },
    {
      id: g2, title: "Ship LifeOS version 2", category: "Project", progress: 0, deadline: day(21), createdAt: day(-30),
      milestones: [
        { id: uid("m"), text: "Design system", done: true },
        { id: uid("m"), text: "Local data and accounts", done: true },
        { id: uid("m"), text: "AI mentor", done: false },
        { id: uid("m"), text: "Launch", done: false },
      ],
    },
    { id: uid("g"), title: "Improve DSA fundamentals", category: "Learning", progress: 35, deadline: day(90), createdAt: day(-45), milestones: [] },
    { id: uid("g"), title: "Exercise four times a week", category: "Health", progress: 50, createdAt: day(-20), milestones: [] },
  ];

  const levels: [string, string, number, number][] = [
    ["JavaScript", "Engineering", 72, 85],
    ["React", "Engineering", 62, 80],
    ["Git & GitHub", "Tools", 78, 80],
    ["Data structures", "Computer science", 38, 75],
    ["SQL", "Data", 45, 70],
    ["Python", "Engineering", 58, 70],
    ["Machine learning", "Data", 20, 50],
  ];
  ws.skills = levels.map(([name, category, level, target]) => ({ id: uid("s"), name, category, level, target }));

  ws.tasks = [
    { id: uid("t"), text: "Solve 2 DSA problems", done: false, priority: "high", due: day(0), goalId: ws.goals[2].id, createdAt: day(-1) },
    { id: uid("t"), text: "Study React Server Components for 40 minutes", done: false, priority: "medium", due: day(0), createdAt: day(-1) },
    { id: uid("t"), text: "Wire up the mentor chat", done: false, priority: "high", due: day(2), goalId: g2, createdAt: day(-2) },
    { id: uid("t"), text: "Review last week's pull requests", done: false, priority: "low", due: day(-1), createdAt: day(-3) },
    { id: uid("t"), text: "Write the project case study outline", done: false, priority: "medium", due: day(5), goalId: g1, createdAt: day(-2) },
    { id: uid("t"), text: "Update LifeOS UI", done: true, priority: "medium", createdAt: day(-3), completedAt: day(-1) },
    { id: uid("t"), text: "Set up the Git branching workflow", done: true, priority: "low", createdAt: day(-4), completedAt: day(-2) },
  ];

  if (trackId === "software") {
    ws.roadmap.forEach((stage, i) => {
      if (i < 2) stage.items.forEach((it) => (it.done = true));
      if (i === 2) stage.items.forEach((it, j) => (it.done = j < 3));
      if (i === 3) stage.items.forEach((it, j) => (it.done = j < 1));
    });
  }

  ws.projects = [
    { id: uid("p"), name: "LifeOS", description: "Personal future and career growth platform.", tech: ["Next.js", "TypeScript", "CSS"], progress: 78, status: "building", createdAt: day(-30) },
    { id: uid("p"), name: "DSA Tracker", description: "Dashboard for algorithm practice and streaks.", tech: ["React", "Node.js"], progress: 85, status: "building", createdAt: day(-70) },
    { id: uid("p"), name: "Portfolio website", description: "Personal project showcase with case studies.", tech: ["HTML", "CSS", "JavaScript"], progress: 100, status: "shipped", createdAt: day(-120) },
    { id: uid("p"), name: "Habit coach bot", description: "Chat bot that nudges daily habits.", tech: ["Python"], progress: 5, status: "idea", createdAt: day(-5) },
  ];

  const rand = rng(42);
  const activity: Record<string, number> = {};
  for (let i = 0; i < 112; i++) {
    const r = rand();
    if (i < 6) activity[day(-i)] = 1 + Math.floor(rand() * 3);
    else if (r > 0.42) activity[day(-i)] = 1 + Math.floor(rand() * 5);
  }
  delete activity[day(-6)];
  ws.activity = activity;
  ws.chat = [];
  return ws;
}

/** Validate and normalize an imported workspace. Returns null if it is not usable. */
export function sanitizeWorkspace(raw: unknown): Workspace | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Workspace>;
  if (!r.profile || typeof r.profile !== "object") return null;
  const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  const base = emptyWorkspace(String(r.profile.name || "You"), String(r.profile.trackId || "software"));
  return {
    ...base,
    profile: { ...base.profile, ...r.profile },
    goals: arr(r.goals),
    skills: arr(r.skills),
    tasks: arr(r.tasks),
    roadmap: Array.isArray(r.roadmap) ? (r.roadmap as RoadmapStage[]) : base.roadmap,
    projects: arr(r.projects),
    activity: r.activity && typeof r.activity === "object" ? (r.activity as Record<string, number>) : {},
    chat: arr(r.chat),
  };
}
