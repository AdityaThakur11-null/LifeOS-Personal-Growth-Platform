"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import PageHeader from "@/components/PageHeader";
import { useWorkspace } from "@/components/Providers";
import RichText from "@/components/RichText";
import { localMentor, snapshotText, SUGGESTIONS } from "@/lib/mentor";
import { metrics, streakOf } from "@/lib/metrics";
import { cn, firstName } from "@/lib/utils";

export default function MentorPage() {
  const { ws, actions } = useWorkspace();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const m = metrics(ws);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [ws.chat.length, busy]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setInput("");
    setBusy(true);
    actions.addChat({ role: "user", text });
    const history = [...ws.chat, { role: "user" as const, text }].map((c) => ({ role: c.role, text: c.text }));
    let reply = "";
    let source: "local" | "claude" = "local";
    try {
      const res = await fetch("/api/mentor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history, context: snapshotText(ws) }) });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        if (data.reply) { reply = data.reply; source = "claude"; }
      }
    } catch {
      /* offline or not configured: fall through to the local coach */
    }
    if (!reply) {
      await new Promise((r) => setTimeout(r, 450));
      reply = localMentor(text, ws);
    }
    actions.addChat({ role: "assistant", text: reply, source });
    setBusy(false);
  };

  const lastSource = [...ws.chat].reverse().find((c) => c.role === "assistant")?.source;

  return (
    <>
      <PageHeader title="AI Mentor" subtitle="Advice based on your own goals, skills and tasks." />
      <div className="mentor">
        <section className="tile chat" aria-label="Conversation">
          <header className="chat__head">
            <span className="avatar avatar--bot"><Icon name="bot" size={18} /></span>
            <div>
              <strong>LifeOS Mentor</strong>
              <span className="muted small">{lastSource === "claude" ? "Powered by Claude" : "Local coach · works offline"}</span>
            </div>
            {ws.chat.length > 0 && <button className="btn btn--ghost btn--sm chat__clear" onClick={actions.clearChat}>Clear chat</button>}
          </header>

          <div className="chat__log" role="log" aria-live="polite">
            <div className="msg msg--ai">
              <div className="msg__bubble"><RichText text={`Hi ${firstName(ws.profile.name)}! I can see your goals, skills, roadmap and tasks. Ask me what to do next, or pick a question below.`} /></div>
            </div>
            {ws.chat.map((c) => (
              <div key={c.id} className={cn("msg", c.role === "user" ? "msg--me" : "msg--ai")}>
                <div className="msg__bubble"><RichText text={c.text} /></div>
              </div>
            ))}
            {busy && <div className="msg msg--ai"><div className="msg__bubble typing" aria-label="Mentor is typing"><i /><i /><i /></div></div>}
            <div ref={end} />
          </div>

          <div className="chat__suggest">
            {SUGGESTIONS.map((s) => <button key={s} className="chip chip--btn" onClick={() => send(s)} disabled={busy}>{s}</button>)}
          </div>
          <form className="chat__form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask your mentor…" aria-label="Message" />
            <button className="btn btn--primary" type="submit" disabled={busy || !input.trim()} aria-label="Send message"><Icon name="send" size={17} /></button>
          </form>
        </section>

        <aside className="tile snapshot" aria-label="What the mentor sees">
          <h2 className="tile__title">What the mentor sees</h2>
          <dl className="kv">
            <div><dt>Target</dt><dd>{ws.profile.career}</dd></div>
            <div><dt>Trajectory</dt><dd>{m.overall}%</dd></div>
            <div><dt>Streak</dt><dd>{streakOf(ws.activity)} days</dd></div>
            <div><dt>Open goals</dt><dd>{ws.goals.length}</dd></div>
            <div><dt>Open tasks</dt><dd>{ws.tasks.filter((t) => !t.done).length}</dd></div>
          </dl>
          <p className="muted small">Add an <code>ANTHROPIC_API_KEY</code> to switch from the built-in coach to Claude. See the README.</p>
        </aside>
      </div>
    </>
  );
}
