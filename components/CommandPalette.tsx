"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "./Modal";
import Icon from "./Icon";
import type { IconName } from "./icons";
import { NAV } from "./nav";
import { useAuth, useTheme, useToast, useWorkspace } from "./Providers";
import { fireIntent } from "@/lib/intent";
import { cn } from "@/lib/utils";

interface Cmd {
  id: string;
  label: string;
  group: string;
  icon: IconName;
  run: () => void;
}

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { actions } = useWorkspace();
  const { logout } = useAuth();
  const { cycle } = useTheme();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      const t = setTimeout(() => input.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  const cmds = useMemo<Cmd[]>(() => {
    const go = (href: string) => () => router.push(href);
    const create = (href: string, intent: string) => () => {
      router.push(href);
      fireIntent(intent);
    };
    const query = q.trim();
    const list: Cmd[] = [];
    if (query)
      list.push({ id: "add-task", group: "Create", icon: "plus", label: `Add task: ${query}`, run: () => { actions.addTask({ text: query }); toast("Task added"); } });
    list.push(
      ...NAV.map((n) => ({ id: `go-${n.href}`, group: "Go to", icon: n.icon, label: n.label, run: go(n.href) })),
      { id: "new-goal", group: "Create", icon: "target", label: "New goal", run: create("/goals", "goal") },
      { id: "new-skill", group: "Create", icon: "brain", label: "New skill", run: create("/skills", "skill") },
      { id: "new-project", group: "Create", icon: "rocket", label: "New project", run: create("/projects", "project") },
      { id: "theme", group: "Settings", icon: "moon", label: "Switch theme", run: cycle },
      { id: "logout", group: "Settings", icon: "logout", label: "Log out", run: () => { logout(); router.push("/"); } },
    );
    const lower = query.toLowerCase();
    return query ? list.filter((c) => c.id === "add-task" || c.label.toLowerCase().includes(lower)) : list;
  }, [q, router, actions, toast, cycle, logout]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    document.getElementById(`cmd-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = (c?: Cmd) => {
    if (!c) return;
    onClose();
    c.run();
  };

  return (
    <Modal open={open} onClose={onClose} variant="palette" label="Command palette">
      <div className="palette">
        <div className="palette__field">
          <Icon name="search" />
          <input
            ref={input}
            className="palette__input"
            placeholder="Jump to a page, or type a task and press Enter"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={cmds.length ? `cmd-${active}` : undefined}
            aria-label="Search commands"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(cmds.length - 1, a + 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              else if (e.key === "Enter") { e.preventDefault(); run(cmds[active]); }
            }}
          />
          <kbd className="kbd">Esc</kbd>
        </div>
        <ul id="cmd-list" className="palette__list" role="listbox" aria-label="Commands">
          {cmds.map((c, i) => (
            <li key={c.id} id={`cmd-${i}`} role="option" aria-selected={i === active} className={cn("palette__item", i === active && "is-active")} onMouseMove={() => setActive(i)} onClick={() => run(c)}>
              <Icon name={c.icon} size={17} />
              <span className="palette__label">{c.label}</span>
              <span className="palette__group">{c.group}</span>
            </li>
          ))}
          {!cmds.length && <li className="palette__none">Nothing matches “{q}”.</li>}
        </ul>
      </div>
    </Modal>
  );
}
