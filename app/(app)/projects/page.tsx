"use client";

import { useState } from "react";
import EmptyState from "@/components/EmptyState";
import Icon from "@/components/Icon";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import ProgressBar from "@/components/ProgressBar";
import { useToast, useWorkspace } from "@/components/Providers";
import { useIntent } from "@/lib/intent";
import type { Project, ProjectStatus } from "@/lib/types";
import { clamp, cn, type CSSVars } from "@/lib/utils";

const COLUMNS: { id: ProjectStatus; label: string; hint: string; icon: "lightbulb" | "layers" | "rocket" }[] = [
  { id: "idea", label: "Ideas", hint: "Worth exploring", icon: "lightbulb" },
  { id: "building", label: "Building", hint: "In progress", icon: "layers" },
  { id: "shipped", label: "Shipped", hint: "Live and proven", icon: "rocket" },
];

interface Draft { name: string; description: string; tech: string; status: ProjectStatus; progress: number; link: string }
const blank: Draft = { name: "", description: "", tech: "", status: "idea", progress: 0, link: "" };

export default function ProjectsPage() {
  const { ws, actions } = useWorkspace();
  const toast = useToast();
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [d, setD] = useState<Draft>(blank);
  const [over, setOver] = useState<ProjectStatus | null>(null);

  const openNew = () => { setD(blank); setEditing("new"); };
  useIntent("project", openNew);

  const openEdit = (p: Project) => {
    setD({ name: p.name, description: p.description, tech: p.tech.join(", "), status: p.status, progress: p.progress, link: p.link ?? "" });
    setEditing(p);
  };

  const move = (id: string, status: ProjectStatus) => {
    actions.updateProject(id, { status, ...(status === "shipped" ? { progress: 100 } : {}) });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!d.name.trim()) return;
    const payload = {
      name: d.name.trim(),
      description: d.description.trim(),
      tech: d.tech.split(",").map((t) => t.trim()).filter(Boolean),
      status: d.status,
      progress: d.status === "shipped" ? 100 : clamp(d.progress),
      link: d.link.trim() || undefined,
    };
    if (editing === "new") { actions.addProject(payload); toast("Project added"); }
    else if (editing) actions.updateProject(editing.id, payload);
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Projects are proof of what you can build. Drag cards between columns as they move."
        actions={<button className="btn btn--primary" onClick={openNew}><Icon name="plus" size={17} /> New project</button>}
      />

      {ws.projects.length === 0 ? (
        <EmptyState icon="rocket" title="No projects yet" body="Pick something small you can ship in two weeks. Finished projects beat perfect plans." action={<button className="btn btn--primary" onClick={openNew}><Icon name="plus" size={16} /> Add a project</button>} />
      ) : (
        <div className="board">
          {COLUMNS.map((col) => {
            const items = ws.projects.filter((p) => p.status === col.id);
            return (
              <section
                key={col.id}
                className={cn("column", over === col.id && "is-over")}
                aria-label={col.label}
                onDragOver={(e) => { e.preventDefault(); setOver(col.id); }}
                onDragLeave={() => setOver((o) => (o === col.id ? null : o))}
                onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("text/plain"); if (id) move(id, col.id); }}
              >
                <header className="column__head">
                  <Icon name={col.icon} size={17} />
                  <h2>{col.label}</h2>
                  <span className="column__count">{items.length}</span>
                </header>
                <div className="column__body">
                  {items.map((p) => (
                    <article key={p.id} className="tile project" draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", p.id)}>
                      <div className="project__top">
                        <h3 className="project__name"><button className="plain-btn" onClick={() => openEdit(p)}>{p.name}</button></h3>
                        <Icon name="grip" size={16} className="project__grip" />
                      </div>
                      {p.description && <p className="muted small">{p.description}</p>}
                      {p.tech.length > 0 && <div className="chips">{p.tech.map((t) => <span key={t} className="chip">{t}</span>)}</div>}
                      <ProgressBar value={p.progress} tone={p.status === "shipped" ? "mint" : "ion"} label={`${p.name} progress`} />
                      <div className="project__foot">
                        <span className="muted small">{p.progress}%</span>
                        {p.link && <a className="link-sm" href={p.link} target="_blank" rel="noopener noreferrer">Visit <Icon name="external" size={13} /></a>}
                      </div>
                    </article>
                  ))}
                  {!items.length && <p className="column__empty">Drop a project here</p>}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "New project" : "Edit project"}>
        <form className="stack" onSubmit={submit}>
          <label className="field"><span className="field__label">Name</span><input className="input" autoFocus value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Budget tracker" /></label>
          <label className="field"><span className="field__label">What is it?</span><input className="input" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} placeholder="A small app that shows where my money goes" /></label>
          <label className="field"><span className="field__label">Tech <em>(comma separated)</em></span><input className="input" value={d.tech} onChange={(e) => setD({ ...d, tech: e.target.value })} placeholder="React, Node.js" /></label>
          <div className="row">
            <label className="field grow">
              <span className="field__label">Status</span>
              <select className="input" value={d.status} onChange={(e) => setD({ ...d, status: e.target.value as ProjectStatus })}>
                <option value="idea">Idea</option><option value="building">Building</option><option value="shipped">Shipped</option>
              </select>
            </label>
            <label className="field grow">
              <span className="field__label">Progress: {d.status === "shipped" ? 100 : d.progress}%</span>
              <input className="range" type="range" min={0} max={100} disabled={d.status === "shipped"} value={d.status === "shipped" ? 100 : d.progress} style={{ "--v": d.status === "shipped" ? 100 : d.progress } as CSSVars} onChange={(e) => setD({ ...d, progress: Number(e.target.value) })} />
            </label>
          </div>
          <label className="field"><span className="field__label">Link <em>(optional)</em></span><input className="input" type="url" value={d.link} onChange={(e) => setD({ ...d, link: e.target.value })} placeholder="https://" /></label>
          <div className="dialog__actions dialog__actions--split">
            {editing && editing !== "new" ? <button type="button" className="btn btn--danger" onClick={() => { actions.deleteProject(editing.id); setEditing(null); }}><Icon name="trash" size={16} /> Delete</button> : <span />}
            <div className="row">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn--primary" disabled={!d.name.trim()}>{editing === "new" ? "Add project" : "Save changes"}</button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
