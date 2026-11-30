import Link from "next/link";
import DemoButton from "@/components/landing/DemoButton";
import LandingNav from "@/components/landing/LandingNav";
import SpotlightGrid from "@/components/landing/SpotlightGrid";
import Brand from "@/components/Brand";
import Icon from "@/components/Icon";
import type { IconName } from "@/components/icons";
import OrbitRings from "@/components/OrbitRings";

const FLOW: { icon: IconName; name: string; text: string }[] = [
  { icon: "target", name: "Goals", text: "Define the outcome and the milestones that prove it." },
  { icon: "brain", name: "Skills", text: "Rate what you know against what the goal demands." },
  { icon: "map", name: "Roadmap", text: "Turn the gaps into ordered stages and steps." },
  { icon: "tasks", name: "Tasks", text: "Pick today’s steps. Finishing them moves everything above." },
  { icon: "rocket", name: "Projects", text: "Ship work that shows the skills are real." },
];

const FAQ = [
  ["Is LifeOS free?", "Yes. There is nothing to pay for and no limits on goals, skills, tasks or projects."],
  ["Where is my data stored?", "In your browser’s local storage on this device. Nothing is uploaded. Export a backup from your profile whenever you like, and import it on another device."],
  ["Does the AI mentor need an API key?", "No. A built-in coach answers from your own data and works offline. If you self-host LifeOS and add an Anthropic API key, the mentor switches to Claude."],
  ["Does it work on my phone?", "Yes. The layout adapts to small screens, and you can add it to your home screen like an app."],
];

const heat = Array.from({ length: 16 * 7 }, (_, i) => ((i * 7 + (i % 5) * 3 + Math.floor(i / 11)) % 9 > 3 ? (i * 5) % 5 : 0));

export default function Home() {
  return (
    <>
      <LandingNav />
      <main id="top">
        <section className="hero">
          <div className="hero__copy">
            <h1 className="hero__title">Build your future one day at a time.</h1>
            <p className="hero__lead">LifeOS connects your goals, skills, roadmap, tasks and projects, so you always know the next thing worth doing.</p>
            <div className="hero__cta">
              <Link href="/signup" className="btn btn--primary btn--lg">Create your workspace <Icon name="arrowRight" size={18} /></Link>
              <DemoButton />
            </div>
            <p className="hero__fine"><Icon name="shield" size={15} /> Free. No card. Your data never leaves your browser.</p>
          </div>

          <div className="hero__stage" aria-label="Preview of the LifeOS dashboard with sample data">
            <div className="glow-card">
              <div className="glow-card__in">
                <div className="glow-card__head">
                  <span className="chip">Sample workspace</span>
                  <span className="chip" data-tone="ember"><Icon name="flame" size={13} /> 6 day streak</span>
                </div>
                <div className="glow-card__body">
                  <OrbitRings size={210} data={[{ label: "Goals", value: 72, tone: "ion" }, { label: "Skills", value: 58, tone: "violet" }, { label: "Roadmap", value: 64, tone: "mint" }, { label: "Tasks", value: 81, tone: "ember" }]}>
                    <strong className="orbit__big">68%</strong>
                    <span className="orbit__cap">trajectory</span>
                  </OrbitRings>
                  <ul className="legend legend--col">
                    {[["Goals", 72, "ion"], ["Skills", 58, "violet"], ["Roadmap", 64, "mint"], ["Tasks", 81, "ember"]].map(([l, v, t]) => (
                      <li key={l as string} data-tone={t as string}><i className="legend__dot" /><span>{l}</span><strong>{v}%</strong></li>
                    ))}
                  </ul>
                </div>
                <ul className="mini-tasks">
                  <li><span className="check" data-checked><Icon name="check" size={13} strokeWidth={3.2} /></span> Wire up the mentor chat</li>
                  <li><span className="check" /> Solve 2 DSA problems <em>Today</em></li>
                  <li><span className="check" /> Study React Server Components</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="connected">
          <div className="section__head">
            <h2 className="section__title">Everything feeds the next step.</h2>
            <p className="section__lead">Most planners keep goals, learning and to-dos in separate places. In LifeOS each one drives the next, so progress anywhere moves your overall trajectory.</p>
          </div>
          <ol className="flow">
            {FLOW.map((f, i) => (
              <li key={f.name} className="flow__step">
                <span className="flow__icon"><Icon name={f.icon} size={22} /></span>
                <h3>{f.name}</h3>
                <p>{f.text}</p>
                {i < FLOW.length - 1 && <span className="flow__link" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </section>

        <section className="section" id="features">
          <div className="section__head">
            <h2 className="section__title">A workspace you will actually open every day.</h2>
          </div>
          <SpotlightGrid className="features">
            <article className="spot feat feat--wide">
              <h3>See where you stand in one glance</h3>
              <p>Four rings track goals, skills, roadmap and tasks. The centre number is your overall trajectory, recalculated every time you finish something.</p>
              <div className="feat__rings"><OrbitRings size={170} data={[{ label: "Goals", value: 80, tone: "ion" }, { label: "Skills", value: 60, tone: "violet" }, { label: "Roadmap", value: 45, tone: "mint" }, { label: "Tasks", value: 90, tone: "ember" }]} /></div>
            </article>
            <article className="spot feat">
              <h3>Build the habit</h3>
              <p>Every completed task, milestone and roadmap step lights up your consistency map.</p>
              <div className="feat__heat" aria-hidden="true">{heat.map((l, i) => <i key={i} className="heat__cell" data-l={l} />)}</div>
            </article>
            <article className="spot feat">
              <h3>A mentor that knows your plan</h3>
              <p>Ask what to focus on and get an answer built from your own goals and deadlines.</p>
              <div className="feat__chat" aria-hidden="true">
                <span className="msg__bubble">What should I focus on today?</span>
                <span className="msg__bubble msg__bubble--ai">Clear your 1 overdue task, then spend 45 minutes on DSA, your biggest gap.</span>
              </div>
            </article>
            <article className="spot feat">
              <h3>Roadmaps you can start from</h3>
              <p>Pick a track such as software, data, design or product, then edit every stage and step.</p>
            </article>
            <article className="spot feat feat--wide">
              <div>
                <h3>Private by design</h3>
                <p>Your workspace lives in your browser. Export a JSON backup any time, import it anywhere, and delete everything with one click.</p>
              </div>
              <ul className="feat__ticks">
                <li><Icon name="check" size={16} /> No tracking of your plans</li>
                <li><Icon name="check" size={16} /> Backups are plain JSON files</li>
                <li><Icon name="check" size={16} /> Light and dark themes</li>
              </ul>
            </article>
          </SpotlightGrid>
        </section>

        <section className="section section--narrow" id="faq">
          <div className="section__head"><h2 className="section__title">Questions</h2></div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q} className="faq__item">
                <summary>{q}<Icon name="chevronDown" size={18} /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="cta">
          <h2>Start with one goal. See what happens in a week.</h2>
          <div className="hero__cta hero__cta--center">
            <Link href="/signup" className="btn btn--primary btn--lg">Create your workspace</Link>
            <DemoButton />
          </div>
        </section>
      </main>

      <footer className="foot">
        <Brand />
        <p>© {new Date().getFullYear()} LifeOS. Built to help you decide what to do next.</p>
      </footer>
    </>
  );
}
