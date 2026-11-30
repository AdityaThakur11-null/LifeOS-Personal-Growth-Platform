"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import { useAuth, useTheme, useToast, useWorkspace } from "@/components/Providers";
import { sanitizeWorkspace } from "@/lib/seed";
import { TRACKS } from "@/lib/templates";
import type { ThemePref, Workspace } from "@/lib/types";
import { download, initials, todayKey } from "@/lib/utils";

type Confirm = null | "sample" | "reset" | "delete" | { import: Workspace };

export default function ProfilePage() {
  const { ws, actions } = useWorkspace();
  const { user, logout, deleteAccount } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const avatarFile = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(ws.profile);
  const [confirm, setConfirm] = useState<Confirm>(null);

  const dirty = JSON.stringify(form) !== JSON.stringify(ws.profile);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm({ ...form, [k]: v });

  const chooseAvatarFile = (picked?: File) => {
    if (!picked) return;
    if (!picked.type.startsWith("image/")) { toast("Choose an image file.", { kind: "error" }); return; }
    if (picked.size > 2 * 1024 * 1024) { toast("Choose an image smaller than 2 MB.", { kind: "error" }); return; }
    const reader = new FileReader();
    reader.onload = () => set("avatar", String(reader.result));
    reader.readAsDataURL(picked);
    if (avatarFile.current) avatarFile.current.value = "";
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    actions.updateProfile({ ...form, name: form.name.trim(), hoursPerDay: Math.min(16, Math.max(0, Number(form.hoursPerDay) || 0)) });
    toast("Profile saved");
  };

  const onImport = async (f?: File) => {
    if (!f) return;
    try {
      const parsed = sanitizeWorkspace(JSON.parse(await f.text()));
      if (!parsed) throw new Error("bad");
      setConfirm({ import: parsed });
    } catch {
      toast("That file is not a valid LifeOS export.", { kind: "error" });
    }
    if (file.current) file.current.value = "";
  };

  const themes: [ThemePref, string, "moon" | "sun" | "monitor"][] = [["dark", "Dark", "moon"], ["light", "Light", "sun"], ["system", "System", "monitor"]];

  return (
    <>
      <PageHeader title="Profile" subtitle="Your details help LifeOS personalise your roadmap and mentor." />

      <div className="profile">
        <form className="tile profile__main" onSubmit={save}>
          <div className="profile__id">
            <span className="avatar avatar--xl" aria-label="Profile picture">{form.avatar?.startsWith("data:") ? <img src={form.avatar} alt="" /> : form.avatar || initials(form.name)}</span>
            <div>
              <h2 className="tile__title">{form.name || "Your name"}</h2>
              <p className="muted">{form.career}{user && !user.isDemo ? ` · ${user.email}` : user?.isDemo ? " · Demo workspace" : ""}</p>
            </div>
          </div>
          <div className="field profile__pictures">
            <span className="field__label">Profile picture</span>
            <div className="avatar-picks" aria-label="Choose a profile picture">
              {["🌿", "🌙", "🌻", "🦊", "🐼", "🐸", "🚀", "🎨"].map((picture) => (
                <button key={picture} type="button" className={`avatar-pick${form.avatar === picture ? " is-selected" : ""}`} aria-label={`Use ${picture} profile picture`} aria-pressed={form.avatar === picture} onClick={() => set("avatar", picture)}>{picture}</button>
              ))}
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => avatarFile.current?.click()}>Upload photo</button>
              <input ref={avatarFile} type="file" accept="image/*" hidden onChange={(e) => chooseAvatarFile(e.target.files?.[0])} />
              {form.avatar && <button type="button" className="btn btn--ghost btn--sm" onClick={() => set("avatar", undefined)}>Remove</button>}
            </div>
            <span className="field__hint">Pick a fun avatar or upload an image up to 2 MB.</span>
          </div>
          <div className="grid2">
            <label className="field"><span className="field__label">Full name</span><input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} /></label>
            <label className="field">
              <span className="field__label">Career track</span>
              <select className="input" value={form.trackId} onChange={(e) => { const t = TRACKS.find((x) => x.id === e.target.value); setForm({ ...form, trackId: e.target.value, career: t?.name ?? form.career }); }}>
                {TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <span className="field__hint">Changing this label does not replace your roadmap. Use “Change track” on the Roadmap page for that.</span>
            </label>
            <label className="field"><span className="field__label">Currently studying</span><input className="input" value={form.study} onChange={(e) => set("study", e.target.value)} placeholder="Computer Science" /></label>
            <label className="field"><span className="field__label">Hours per day</span><input className="input" type="number" min={0} max={16} step={0.5} value={form.hoursPerDay} onChange={(e) => set("hoursPerDay", Number(e.target.value))} /></label>
            <label className="field"><span className="field__label">Target date</span><input className="input" type="date" value={form.targetDate ?? ""} onChange={(e) => set("targetDate", e.target.value || undefined)} /></label>
          </div>
          <label className="field"><span className="field__label">About you</span><textarea className="input" rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="One or two lines on where you are heading." /></label>
          <div className="row">
            <button className="btn btn--primary" type="submit" disabled={!dirty || !form.name.trim()}>Save changes</button>
            {dirty && <button type="button" className="btn btn--ghost" onClick={() => setForm(ws.profile)}>Discard</button>}
          </div>
        </form>

        <div className="profile__side">
          <section className="tile">
            <h2 className="tile__title">Appearance</h2>
            <div className="seg seg--full" role="radiogroup" aria-label="Theme">
              {themes.map(([k, label, icon]) => (
                <button key={k} role="radio" aria-checked={theme === k} className="seg__btn" onClick={() => setTheme(k)}><Icon name={icon} size={15} /> {label}</button>
              ))}
            </div>
          </section>

          <section className="tile">
            <h2 className="tile__title">Your data</h2>
            <p className="muted small">Everything is stored in this browser. Export a backup before clearing site data or switching devices.</p>
            <div className="stack stack--tight">
              <button className="btn btn--ghost btn--block" onClick={() => { download(`lifeos-backup-${todayKey()}.json`, JSON.stringify(ws, null, 2)); toast("Backup downloaded"); }}><Icon name="download" size={16} /> Export backup</button>
              <button className="btn btn--ghost btn--block" onClick={() => file.current?.click()}><Icon name="upload" size={16} /> Import backup</button>
              <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
              <button className="btn btn--ghost btn--block" onClick={() => setConfirm("sample")}><Icon name="wand" size={16} /> Load sample data</button>
            </div>
          </section>

          <section className="tile tile--danger">
            <h2 className="tile__title">Account</h2>
            <div className="stack stack--tight">
              <button className="btn btn--ghost btn--block" onClick={() => { logout(); router.push("/"); }}><Icon name="logout" size={16} /> Log out</button>
              <button className="btn btn--ghost btn--block" onClick={() => setConfirm("reset")}><Icon name="refresh" size={16} /> Clear all my data</button>
              <button className="btn btn--danger btn--block" onClick={() => setConfirm("delete")}><Icon name="trash" size={16} /> {user?.isDemo ? "Reset demo and sign out" : "Delete account"}</button>
            </div>
          </section>
        </div>
      </div>

      {(() => {
        const c = confirm;
        const kind = c === null ? null : typeof c === "string" ? c : "import";
        const copy = {
          sample: { title: "Load sample data?", body: "This replaces your goals, skills, tasks, roadmap and projects with sample content.", cta: "Load sample data", danger: false },
          reset: { title: "Clear all your data?", body: "Goals, skills, tasks, roadmap, projects and chat will be removed. Your account stays.", cta: "Clear data", danger: true },
          delete: { title: user?.isDemo ? "Reset the demo?" : "Delete your account?", body: user?.isDemo ? "The demo workspace is reset and you are signed out." : "Your account and all of its data are permanently removed from this browser. This cannot be undone.", cta: user?.isDemo ? "Reset and sign out" : "Delete account", danger: true },
          import: { title: "Replace data with this backup?", body: "Your current workspace will be replaced by the contents of the file.", cta: "Import backup", danger: true },
        };
        const k = kind ? copy[kind] : null;
        return (
          <Modal open={!!k} onClose={() => setConfirm(null)} title={k?.title ?? ""} description={k?.body}>
            <div className="dialog__actions">
              <button className="btn btn--ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button
                className={k?.danger ? "btn btn--danger" : "btn btn--primary"}
                onClick={() => {
                  if (c === "sample") { actions.loadSample(); toast("Sample data loaded"); }
                  else if (c === "reset") { actions.resetWorkspace(); toast("Your data was cleared"); }
                  else if (c === "delete") { deleteAccount(); router.push("/"); }
                  else if (c && typeof c === "object") { actions.replaceWorkspace(c.import); setForm(c.import.profile); toast("Backup imported"); }
                  setConfirm(null);
                }}
              >
                {k?.cta}
              </button>
            </div>
          </Modal>
        );
      })()}
    </>
  );
}
