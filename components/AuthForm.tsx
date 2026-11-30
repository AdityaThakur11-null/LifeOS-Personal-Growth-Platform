"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Brand from "./Brand";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";
import OrbitRings from "./OrbitRings";
import { useAuth } from "./Providers";
import { TRACKS } from "@/lib/templates";
import { emailError, nameError } from "@/lib/validation";

type Errors = Partial<Record<"name" | "email" | "password" | "form", string>>;

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const router = useRouter();
  const { status, login, signup: doSignup, enterDemo } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [track, setTrack] = useState(TRACKS[0].id);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const fieldError = (field: "name" | "email" | "password", value: string) => {
    if (field === "name") return signup ? nameError(value) : "";
    if (field === "email") return emailError(value);
    return signup ? (value.length < 8 ? "Use at least 8 characters." : "") : (!value ? "Enter your password." : "");
  };

  const updateField = (field: "name" | "email" | "password", value: string) => {
    setErrors((current) => {
      const next = { ...current, [field]: fieldError(field, value) };
      delete next.form;
      if (!next[field]) delete next[field];
      return next;
    });
  };

  useEffect(() => {
    if (status === "authed") router.replace("/dashboard");
  }, [status, router]);

  const validate = () => {
    const e: Errors = {};
    if (signup && nameError(name)) e.name = nameError(name);
    if (emailError(email)) e.email = emailError(email);
    if (signup ? password.length < 8 : !password) e.password = signup ? "Use at least 8 characters." : "Enter your password.";
    setErrors(e);
    const firstInvalid = (Object.keys(e) as Array<keyof Errors>)[0];
    if (firstInvalid && firstInvalid !== "form") {
      requestAnimationFrame(() => document.getElementById(firstInvalid)?.focus());
    }
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate() || busy) return;
    setBusy(true);
    const r = signup ? await doSignup(name, email, password, track) : await login(email, password);
    setBusy(false);
    if (!r.ok) setErrors(r.field ? { [r.field]: r.error } : { form: r.error });
  };

  const err = (k: keyof Errors) => (errors[k] ? <span className="field__error" id={`err-${k}`} role="alert">{errors[k]}</span> : null);

  return (
    <main className="auth">
      <section className="auth__aside" aria-hidden="true">
        <Brand />
        <div className="auth__art">
          <OrbitRings size={250} data={[{ label: "Goals", value: 72, tone: "ion" }, { label: "Skills", value: 58, tone: "violet" }, { label: "Roadmap", value: 64, tone: "mint" }, { label: "Tasks", value: 81, tone: "ember" }]}>
            <strong className="orbit__big">68%</strong>
            <span className="orbit__cap">trajectory</span>
          </OrbitRings>
        </div>
        <p className="auth__quote">Goals, skills, a roadmap and today’s tasks, in one place that tells you what to do next.</p>
      </section>

      <section className="auth__main">
        <div className="auth__top">
          <Link href="/" className="auth__back"><Icon name="arrowRight" size={16} className="flip" /> Home</Link>
          <ThemeToggle />
        </div>
        <form className="auth__card" onSubmit={submit} noValidate>
          <h1 className="auth__title">{signup ? "Create your account" : "Welcome back"}</h1>
          <p className="muted">{signup ? "Set up a workspace in under a minute." : "Log in to pick up where you left off."}</p>

          {errors.form && <div className="banner banner--error" role="alert"><Icon name="alert" size={18} /> {errors.form}</div>}

          <div className="stack">
            {signup && (
              <label className="field" data-invalid={!!errors.name || undefined}>
                <span className="field__label">Full name</span>
                <input id="name" className="input" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); updateField("name", e.target.value); }} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} placeholder="Alex Morgan" />
                {err("name")}
              </label>
            )}
            <label className="field" data-invalid={!!errors.email || undefined}>
              <span className="field__label">Email</span>
              <input id="email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); updateField("email", e.target.value); }} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} placeholder="you@example.com" />
              {err("email")}
            </label>
            <label className="field" data-invalid={!!errors.password || undefined}>
              <span className="field__label">Password</span>
              <span className="input-wrap">
                <input id="password" className="input" type={show ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(e) => { setPassword(e.target.value); updateField("password", e.target.value); }} aria-invalid={!!errors.password} aria-describedby={errors.password ? "err-password" : undefined} placeholder={signup ? "At least 8 characters" : "Your password"} />
                <button type="button" className="input-wrap__btn" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}>
                  <Icon name={show ? "eyeOff" : "eye"} size={18} />
                </button>
              </span>
              {err("password")}
            </label>
            {signup && (
              <label className="field">
                <span className="field__label">I’m working toward</span>
                <select className="input" value={track} onChange={(e) => setTrack(e.target.value)}>
                  {TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <span className="field__hint">This picks your starting roadmap. You can change it later.</span>
              </label>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
          </button>

          <div className="divider"><span>or</span></div>
          <button type="button" className="btn btn--ghost btn--block" onClick={enterDemo}>
            <Icon name="sparkles" size={17} /> Explore the demo workspace
          </button>

          <p className="auth__switch">
            {signup ? "Already have an account?" : "New to LifeOS?"} <Link href={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create an account"}</Link>
          </p>
          <p className="auth__note"><Icon name="database" size={14} /> Your data is stored in this browser only. Nothing is sent to a server.</p>
        </form>
      </section>
    </main>
  );
}
