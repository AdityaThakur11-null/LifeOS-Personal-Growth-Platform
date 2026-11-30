"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Brand, { BrandMark } from "./Brand";
import Icon from "./Icon";
import Modal from "./Modal";
import CommandPalette from "./CommandPalette";
import ThemeToggle from "./ThemeToggle";
import { NAV } from "./nav";
import { useAuth, useToast, useWorkspace } from "./Providers";
import { streakOf, taskStats } from "@/lib/metrics";
import { cn, initials } from "@/lib/utils";
import type { Priority } from "@/lib/types";

function Boot() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <BrandMark size={44} />
      <span className="sr-only">Loading your workspace</span>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { ws, actions } = useWorkspace();
  const toast = useToast();
  const [palette, setPalette] = useState(false);
  const [more, setMore] = useState(false);
  const [quick, setQuick] = useState(false);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [due, setDue] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMore(false);
  }, [pathname]);

  const open = taskStats(ws.tasks).open;
  const streak = streakOf(ws.activity);
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const submitQuick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    actions.addTask({ text, priority, due });
    toast("Task added");
    setText("");
    setDue("");
    setPriority("medium");
    setQuick(false);
  };

  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>

      <aside className="rail" aria-label="Primary">
        <Brand href="/dashboard" />
        <nav className="rail__nav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rail__link" aria-current={isActive(n.href) ? "page" : undefined}>
              <Icon name={n.icon} size={19} />
              <span>{n.label}</span>
              {n.href === "/tasks" && open > 0 && <span className="rail__count">{open}</span>}
            </Link>
          ))}
        </nav>
        <div className="rail__foot">
          <div className="streak" title="Consecutive days with at least one completed action">
            <span className={cn("streak__flame", streak > 0 && "is-lit")}><Icon name="flame" size={20} /></span>
            <div>
              <strong>{streak} {streak === 1 ? "day" : "days"}</strong>
              <span>current streak</span>
            </div>
          </div>
          <div className="me">
            <Link href="/profile" className="me__link">
              <span className="avatar" aria-label="Profile picture">{ws.profile.avatar?.startsWith("data:") ? <img src={ws.profile.avatar} alt="" /> : ws.profile.avatar || initials(ws.profile.name)}</span>
              <span className="me__text">
                <strong>{ws.profile.name}</strong>
                <span>{user?.isDemo ? "Demo workspace" : user?.email}</span>
              </span>
            </Link>
            <button className="icon-btn" aria-label="Log out" title="Log out" onClick={() => { logout(); router.push("/"); }}>
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </aside>

      <div className="shell__body">
        <header className="topbar">
          <div className="topbar__brand"><Brand href="/dashboard" /></div>
          <button className="search-btn" onClick={() => setPalette(true)} aria-label="Search or jump to a page (Control or Command K)">
            <Icon name="search" size={17} />
            <span>Search or jump to…</span>
            <kbd className="kbd">Ctrl K</kbd>
          </button>
          <div className="topbar__actions">
            <ThemeToggle />
            <button className="btn btn--primary btn--sm" onClick={() => setQuick(true)}>
              <Icon name="plus" size={16} /> <span className="hide-sm">New task</span>
            </button>
          </div>
        </header>
        <main id="main" className="page" tabIndex={-1}>{children}</main>
      </div>

      <nav className="dock" aria-label="Primary mobile">
        {[NAV[0], NAV[1], NAV[4], NAV[6]].map((n) => (
          <Link key={n.href} href={n.href} className="dock__link" aria-current={isActive(n.href) ? "page" : undefined}>
            <Icon name={n.icon} size={21} />
            <span>{n.label === "AI Mentor" ? "Mentor" : n.label}</span>
          </Link>
        ))}
        <button className="dock__link" onClick={() => setMore(true)} aria-label="More pages">
          <Icon name="menu" size={21} />
          <span>More</span>
        </button>
      </nav>

      <Modal open={more} onClose={() => setMore(false)} title="More" variant="sheet">
        <div className="sheet-grid">
          {[NAV[2], NAV[3], NAV[5], NAV[7]].map((n) => (
            <Link key={n.href} href={n.href} className="sheet-link"><Icon name={n.icon} /> {n.label}</Link>
          ))}
        </div>
        <div className="sheet-row">
          <ThemeToggle />
          <button className="btn btn--ghost" onClick={() => { setMore(false); setPalette(true); }}><Icon name="search" size={16} /> Search</button>
          <button className="btn btn--ghost" onClick={() => { logout(); router.push("/"); }}><Icon name="logout" size={16} /> Log out</button>
        </div>
      </Modal>

      <Modal open={quick} onClose={() => setQuick(false)} title="New task" description="Capture it now, sort it out later.">
        <form className="stack" onSubmit={submitQuick}>
          <label className="field">
            <span className="field__label">What needs to get done?</span>
            <input className="input" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Write the case study intro" />
          </label>
          <div className="row">
            <label className="field grow">
              <span className="field__label">Priority</span>
              <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
              </select>
            </label>
            <label className="field grow">
              <span className="field__label">Due date</span>
              <input className="input" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
            </label>
          </div>
          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setQuick(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={!text.trim()}>Add task</button>
          </div>
        </form>
      </Modal>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === "anon") router.replace("/login");
  }, [status, router]);
  if (status !== "authed") return <Boot />;
  return <Shell>{children}</Shell>;
}
