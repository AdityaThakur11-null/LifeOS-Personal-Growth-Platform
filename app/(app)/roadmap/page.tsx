"use client";

import { useState } from "react";
import Check from "@/components/Check";
import EmptyState from "@/components/EmptyState";
import Icon from "@/components/Icon";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import ProgressBar from "@/components/ProgressBar";
import { useToast, useWorkspace } from "@/components/Providers";
import { roadmapProgress, stageProgress } from "@/lib/metrics";
import { TRACKS } from "@/lib/templates";
import { cn, plural } from "@/lib/utils";

export default function RoadmapPage() {
  const { ws, actions } = useWorkspace();
  const toast = useToast();
  const [trackOpen, setTrackOpen] = useState(false);
  const [track, setTrack] = useState(ws.profile.trackId);
  const [stageOpen, setStageOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const total = roadmapProgress(ws.roadmap);
  const doneStages = ws.roadmap.filter((s) => s.items.length && s.items.every((i) => i.done)).length;
  const current = ws.roadmap.findIndex((s) => !s.items.length || s.items.some((i) => !i.done));

  return (
    <>
      <PageHeader
        title="Roadmap"
        subtitle="One stage at a time, from where you are to where you are going."
        actions={
          <>
            <button className="btn btn--ghost" onClick={() => { setTrack(ws.profile.trackId); setTrackOpen(true); }}><Icon name="compass" size={16} /> Change track</button>
            <button className="btn btn--primary" onClick={() => setStageOpen(true)}><Icon name="plus" size={17} /> Add stage</button>
          </>
        }
      />

      {ws.roadmap.length === 0 ? (
        <EmptyState icon="map" title="Your roadmap is empty" body="Pick a career track to get a ready-made path you can edit." action={<button className="btn btn--primary" onClick={() => setTrackOpen(true)}>Choose a track</button>} />
      ) : (
        <>
          <section className="tile road-summary">
            <div>
              <h2 className="tile__title">{ws.profile.career}</h2>
              <p className="muted">{doneStages} of {plural(ws.roadmap.length, "stage")} complete{current >= 0 ? ` · now on “${ws.roadmap[current].title}”` : " · all done"}</p>
            </div>
            <div className="road-summary__bar"><ProgressBar value={total} tone="mint" label="Roadmap progress" /><strong>{total}%</strong></div>
          </section>

          <ol className="timeline">
            {ws.roadmap.map((s, i) => {
              const p = stageProgress(s);
              const done = s.items.length > 0 && p === 100;
              const status = done ? "done" : i === current ? "current" : "upcoming";
              return (
                <li key={s.id} className="stage" data-status={status}>
                  <span className="stage__node" aria-hidden="true">{done ? <Icon name="check" size={16} strokeWidth={3} /> : <span className="stage__dot" />}</span>
                  <div className="tile stage__card">
                    <div className="stage__head">
                      <div>
                        <span className="chip" data-tone={done ? "mint" : status === "current" ? "ion" : undefined}>{done ? "Completed" : status === "current" ? "Current focus" : "Upcoming"}</span>
                        <h2 className="stage__title">{s.title}</h2>
                        <p className="muted">{s.description}</p>
                      </div>
                      <div className="stage__side">
                        <strong>{p}%</strong>
                        <button className="icon-btn icon-btn--sm" aria-label={`Delete stage ${s.title}`} onClick={() => actions.deleteStage(s.id)}><Icon name="trash" size={16} /></button>
                      </div>
                    </div>
                    <ProgressBar value={p} tone={done ? "mint" : "ion"} label={`${s.title} progress`} />
                    <ul className="list">
                      {s.items.map((it) => (
                        <li key={it.id} className="list__row">
                          <Check checked={it.done} onChange={() => actions.toggleRoadmapItem(s.id, it.id)} label={`Mark "${it.text}" done`} />
                          <span className={cn("list__text", it.done && "is-done")}>{it.text}</span>
                          <button className="icon-btn icon-btn--sm" aria-label={`Remove ${it.text}`} onClick={() => actions.removeRoadmapItem(s.id, it.id)}><Icon name="x" size={15} /></button>
                        </li>
                      ))}
                    </ul>
                    <form className="inline-add" onSubmit={(e) => { e.preventDefault(); actions.addRoadmapItem(s.id, drafts[s.id] ?? ""); setDrafts({ ...drafts, [s.id]: "" }); }}>
                      <input className="input input--sm" value={drafts[s.id] ?? ""} onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })} placeholder="Add a step" aria-label={`Add a step to ${s.title}`} />
                      <button className="btn btn--ghost btn--sm" type="submit" disabled={!(drafts[s.id] ?? "").trim()}>Add</button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <Modal open={trackOpen} onClose={() => setTrackOpen(false)} title="Choose a career track" description="This replaces your current roadmap with a fresh template. Your goals, tasks and skills are not touched.">
        <div className="stack">
          <div className="radio-grid" role="radiogroup" aria-label="Career track">
            {TRACKS.map((t) => (
              <button key={t.id} role="radio" aria-checked={track === t.id} className="radio-card" onClick={() => setTrack(t.id)}>
                <strong>{t.name}</strong>
                <span className="muted small">{t.stages.length} stages · {t.stages.reduce((n, s) => n + s.items.length, 0)} steps</span>
              </button>
            ))}
          </div>
          <div className="dialog__actions">
            <button className="btn btn--ghost" onClick={() => setTrackOpen(false)}>Cancel</button>
            <button className="btn btn--primary" onClick={() => { actions.applyTrack(track); toast("Roadmap updated"); setTrackOpen(false); }}>Use this track</button>
          </div>
        </div>
      </Modal>

      <Modal open={stageOpen} onClose={() => setStageOpen(false)} title="Add a stage">
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; actions.addStage(title, desc); toast("Stage added"); setTitle(""); setDesc(""); setStageOpen(false); }}>
          <label className="field"><span className="field__label">Stage name</span><input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Open source contributions" /></label>
          <label className="field"><span className="field__label">What happens in this stage?</span><input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Make your first three merged pull requests." /></label>
          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setStageOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={!title.trim()}>Add stage</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
