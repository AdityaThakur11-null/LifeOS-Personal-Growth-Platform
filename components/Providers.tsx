"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ChatMessage, Goal, GoalCategory, Priority, Project, RoadmapStage, Skill, Task, ThemePref, User, Workspace } from "@/lib/types";
import * as db from "@/lib/db";
import { buildRoadmap, emptyWorkspace, sampleContent } from "@/lib/seed";
import { getTrack } from "@/lib/templates";
import { todayKey, uid } from "@/lib/utils";
import Icon from "./Icon";

/* ------------------------------------------------------------------ toast */

interface ToastInput {
  message: string;
  kind?: "success" | "info" | "error";
  action?: { label: string; run: () => void };
}
interface ToastItem extends ToastInput {
  id: number;
}
type ToastFn = (message: string, opts?: Omit<ToastInput, "message">) => void;

const ToastCtx = createContext<ToastFn>(() => {});
export const useToast = () => useContext(ToastCtx);

function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);
  const dismiss = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), []);
  const toast = useCallback<ToastFn>(
    (message, opts) => {
      const id = next.current++;
      setItems((l) => [...l.slice(-3), { id, message, ...opts }]);
      setTimeout(() => dismiss(id), opts?.action ? 6500 : 3400);
    },
    [dismiss],
  );
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts" role="region" aria-live="polite" aria-label="Notifications">
        {items.map((t) => (
          <div key={t.id} className="toast" data-kind={t.kind ?? "success"}>
            <Icon name={t.kind === "error" ? "alert" : t.kind === "info" ? "info" : "circleCheck"} size={18} />
            <span className="toast__msg">{t.message}</span>
            {t.action && (
              <button
                className="toast__action"
                onClick={() => {
                  t.action?.run();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button className="toast__close" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>
              <Icon name="x" size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ------------------------------------------------------------------ theme */

interface ThemeValue {
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  cycle: () => void;
}
const ThemeCtx = createContext<ThemeValue>({ theme: "dark", setTheme: () => {}, cycle: () => {} });
export const useTheme = () => useContext(ThemeCtx);

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePref>("dark");
  useEffect(() => setThemeState(db.getTheme()), []);
  const setTheme = useCallback((t: ThemePref) => {
    setThemeState(t);
    db.saveTheme(t);
    if (t === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
  }, []);
  const cycle = useCallback(() => setTheme(theme === "dark" ? "light" : theme === "light" ? "system" : "dark"), [theme, setTheme]);
  const value = useMemo(() => ({ theme, setTheme, cycle }), [theme, setTheme, cycle]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

/* ------------------------------------------------------------------- auth */

type Status = "loading" | "anon" | "authed";
type AuthResult = Awaited<ReturnType<typeof db.logIn>>;

interface AuthValue {
  status: Status;
  user: User | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (name: string, email: string, password: string, trackId: string) => Promise<AuthResult>;
  enterDemo: () => void;
  logout: () => void;
  deleteAccount: () => void;
}
const AuthCtx = createContext<AuthValue | null>(null);
export function useAuth() {
  const v = useContext(AuthCtx);
  if (!v) throw new Error("useAuth must be used inside <Providers>");
  return v;
}

/* ------------------------------------------------------------------- data */

export interface GoalInput {
  title: string;
  category: GoalCategory;
  deadline?: string;
  milestones?: string[];
}
export interface TaskInput {
  text: string;
  priority?: Priority;
  due?: string;
  goalId?: string;
}

export interface Actions {
  addGoal: (i: GoalInput) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  addMilestone: (goalId: string, text: string) => void;
  removeMilestone: (goalId: string, milestoneId: string) => void;
  addSkill: (s: Omit<Skill, "id">) => void;
  addSkills: (s: Omit<Skill, "id">[]) => void;
  updateSkill: (id: string, patch: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;
  addTask: (i: TaskInput) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  clearDone: () => void;
  toggleRoadmapItem: (stageId: string, itemId: string) => void;
  addRoadmapItem: (stageId: string, text: string) => void;
  removeRoadmapItem: (stageId: string, itemId: string) => void;
  addStage: (title: string, description: string) => void;
  deleteStage: (id: string) => void;
  applyTrack: (trackId: string) => void;
  addProject: (p: Omit<Project, "id" | "createdAt">) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  updateProfile: (patch: Partial<Workspace["profile"]>) => void;
  addChat: (m: Omit<ChatMessage, "id" | "at">) => void;
  clearChat: () => void;
  loadSample: () => void;
  resetWorkspace: () => void;
  replaceWorkspace: (ws: Workspace) => void;
}

interface DataValue {
  ws: Workspace | null;
  actions: Actions;
}
const DataCtx = createContext<DataValue | null>(null);

/** The signed-in user's workspace. Only call inside the authenticated app shell. */
export function useWorkspace(): { ws: Workspace; actions: Actions } {
  const v = useContext(DataCtx);
  if (!v || !v.ws) throw new Error("useWorkspace needs a signed-in workspace");
  return { ws: v.ws, actions: v.actions };
}

const bump = (ws: Workspace, delta: number): Workspace => {
  const k = todayKey();
  const n = Math.max(0, (ws.activity[k] ?? 0) + delta);
  const activity = { ...ws.activity };
  if (n === 0) delete activity[k];
  else activity[k] = n;
  return { ...ws, activity };
};

const insertAt = <T,>(list: T[], item: T, index: number) => [...list.slice(0, index), item, ...list.slice(index)];

function AppProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [ws, setWs] = useState<Workspace | null>(null);
  const wsRef = useRef<Workspace | null>(null);
  wsRef.current = ws;

  useEffect(() => {
    const u = db.getSessionUser();
    if (u) {
      setWs(db.loadOrCreateWorkspace(u));
      setUser(u);
      setStatus("authed");
    } else setStatus("anon");
  }, []);

  useEffect(() => {
    if (user && ws && !db.saveWorkspace(user.id, ws)) toast("Could not save: browser storage is full or blocked.", { kind: "error" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, ws]);

  const update = useCallback((fn: (w: Workspace) => Workspace) => setWs((w) => (w ? fn(w) : w)), []);

  const enter = useCallback((u: User, w: Workspace) => {
    db.setSession(u.id);
    setWs(w);
    setUser(u);
    setStatus("authed");
  }, []);

  const auth = useMemo<AuthValue>(
    () => ({
      status,
      user,
      async login(email, password) {
        const r = await db.logIn(email, password);
        if (r.ok) enter(r.user, db.loadOrCreateWorkspace(r.user));
        return r;
      },
      async signup(name, email, password, trackId) {
        const r = await db.signUp(name, email, password);
        if (r.ok) enter(r.user, emptyWorkspace(r.user.name, trackId));
        return r;
      },
      enterDemo() {
        const existing = db.loadWorkspace(db.DEMO_USER);
        enter(db.DEMO_USER, existing ?? sampleContent(db.DEMO_USER.name));
      },
      logout() {
        db.setSession(null);
        setUser(null);
        setWs(null);
        setStatus("anon");
      },
      deleteAccount() {
        if (!user) return;
        db.deleteAccount(user.id);
        setUser(null);
        setWs(null);
        setStatus("anon");
      },
    }),
    [status, user, enter],
  );

  const actions = useMemo<Actions>(() => {
    const undo = (message: string, run: () => void) => toast(message, { kind: "info", action: { label: "Undo", run } });
    type ListKey = "goals" | "skills" | "tasks" | "projects" | "roadmap";
    /** Remove an item by id and offer Undo. Reads from a ref so the toast fires once. */
    const remove = <K extends ListKey>(key: K, id: string, label: (item: Workspace[K][number]) => string) => {
      const w = wsRef.current;
      if (!w) return;
      const list = w[key] as { id: string }[];
      const idx = list.findIndex((x) => x.id === id);
      if (idx < 0) return;
      const item = list[idx];
      undo(label(item as Workspace[K][number]), () => update((x) => ({ ...x, [key]: insertAt(x[key] as { id: string }[], item, idx) }) as Workspace));
      update((x) => ({ ...x, [key]: (x[key] as { id: string }[]).filter((i) => i.id !== id) }) as Workspace);
    };
    return {
      addGoal: ({ title, category, deadline, milestones }) =>
        update((w) => ({
          ...w,
          goals: [{ id: uid("g"), title: title.trim(), category, progress: 0, deadline: deadline || undefined, createdAt: todayKey(), milestones: (milestones ?? []).filter((m) => m.trim()).map((text) => ({ id: uid("m"), text: text.trim(), done: false })) }, ...w.goals],
        })),
      updateGoal: (id, patch) => update((w) => ({ ...w, goals: w.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),
      deleteGoal: (id) => {
        remove("goals", id, (g) => `Deleted goal "${g.title}"`);
        update((w) => ({ ...w, tasks: w.tasks.map((t) => (t.goalId === id ? { ...t, goalId: undefined } : t)) }));
      },
      toggleMilestone: (goalId, mid) =>
        update((w) => {
          const goal = w.goals.find((g) => g.id === goalId);
          const wasDone = goal?.milestones.find((m) => m.id === mid)?.done;
          const next = { ...w, goals: w.goals.map((g) => (g.id === goalId ? { ...g, milestones: g.milestones.map((m) => (m.id === mid ? { ...m, done: !m.done } : m)) } : g)) };
          return bump(next, wasDone ? -1 : 1);
        }),
      addMilestone: (goalId, text) =>
        update((w) => ({ ...w, goals: w.goals.map((g) => (g.id === goalId && text.trim() ? { ...g, milestones: [...g.milestones, { id: uid("m"), text: text.trim(), done: false }] } : g)) })),
      removeMilestone: (goalId, mid) =>
        update((w) => ({ ...w, goals: w.goals.map((g) => (g.id === goalId ? { ...g, milestones: g.milestones.filter((m) => m.id !== mid) } : g)) })),

      addSkill: (s) => update((w) => ({ ...w, skills: [...w.skills, { ...s, id: uid("s") }] })),
      addSkills: (list) => update((w) => ({ ...w, skills: [...w.skills, ...list.filter((s) => !w.skills.some((x) => x.name.toLowerCase() === s.name.toLowerCase())).map((s) => ({ ...s, id: uid("s") }))] })),
      updateSkill: (id, patch) => update((w) => ({ ...w, skills: w.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)) })),
      deleteSkill: (id) => remove("skills", id, (s) => `Deleted skill "${s.name}"`),

      addTask: ({ text, priority = "medium", due, goalId }) =>
        update((w) => ({ ...w, tasks: [{ id: uid("t"), text: text.trim(), done: false, priority, due: due || undefined, goalId: goalId || undefined, createdAt: todayKey() }, ...w.tasks] })),
      updateTask: (id, patch) => update((w) => ({ ...w, tasks: w.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      toggleTask: (id) =>
        update((w) => {
          const t = w.tasks.find((x) => x.id === id);
          if (!t) return w;
          const done = !t.done;
          const next = { ...w, tasks: w.tasks.map((x) => (x.id === id ? { ...x, done, completedAt: done ? todayKey() : undefined } : x)) };
          return bump(next, done ? 1 : -1);
        }),
      deleteTask: (id) => remove("tasks", id, () => "Task deleted"),
      clearDone: () => {
        const removed = wsRef.current?.tasks.filter((t) => t.done) ?? [];
        if (!removed.length) return;
        undo(`Cleared ${removed.length} completed`, () => update((x) => ({ ...x, tasks: [...x.tasks, ...removed] })));
        update((w) => ({ ...w, tasks: w.tasks.filter((t) => !t.done) }));
      },

      toggleRoadmapItem: (stageId, itemId) =>
        update((w) => {
          const was = w.roadmap.find((s) => s.id === stageId)?.items.find((i) => i.id === itemId)?.done;
          const next = { ...w, roadmap: w.roadmap.map((s) => (s.id === stageId ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) } : s)) };
          return bump(next, was ? -1 : 1);
        }),
      addRoadmapItem: (stageId, text) =>
        update((w) => ({ ...w, roadmap: w.roadmap.map((s) => (s.id === stageId && text.trim() ? { ...s, items: [...s.items, { id: uid("ri"), text: text.trim(), done: false }] } : s)) })),
      removeRoadmapItem: (stageId, itemId) =>
        update((w) => ({ ...w, roadmap: w.roadmap.map((s) => (s.id === stageId ? { ...s, items: s.items.filter((i) => i.id !== itemId) } : s)) })),
      addStage: (title, description) =>
        update((w) => ({ ...w, roadmap: [...w.roadmap, { id: uid("stage"), title: title.trim(), description: description.trim(), items: [] }] })),
      deleteStage: (id) => remove("roadmap", id, (s) => `Deleted stage "${s.title}"`),
      applyTrack: (trackId) => update((w) => ({ ...w, roadmap: buildRoadmap(trackId), profile: { ...w.profile, trackId, career: getTrack(trackId).name } })),

      addProject: (p) => update((w) => ({ ...w, projects: [{ ...p, id: uid("p"), createdAt: todayKey() }, ...w.projects] })),
      updateProject: (id, patch) => update((w) => ({ ...w, projects: w.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deleteProject: (id) => remove("projects", id, (p) => `Deleted project "${p.name}"`),

      updateProfile: (patch) => update((w) => ({ ...w, profile: { ...w.profile, ...patch } })),
      addChat: (m) => update((w) => ({ ...w, chat: [...w.chat, { ...m, id: uid("c"), at: new Date().toISOString() }].slice(-60) })),
      clearChat: () => update((w) => ({ ...w, chat: [] })),
      loadSample: () => update((w) => ({ ...sampleContent(w.profile.name, w.profile.trackId), chat: w.chat })),
      resetWorkspace: () => update((w) => emptyWorkspace(w.profile.name, w.profile.trackId)),
      replaceWorkspace: (next) => setWs(next),
    };
  }, [toast, update]);

  const data = useMemo(() => ({ ws, actions }), [ws, actions]);

  return (
    <AuthCtx.Provider value={auth}>
      <DataCtx.Provider value={data}>{children}</DataCtx.Provider>
    </AuthCtx.Provider>
  );
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppProvider>{children}</AppProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
