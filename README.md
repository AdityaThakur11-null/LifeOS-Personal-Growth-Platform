# LifeOS v2

Personal future planner: goals, skills, roadmap, tasks, projects, AI mentor.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```
Requires Node 18.18+. No Tailwind or icon packages needed (all CSS is in `app/styles`, icons are inlined).

## What changed from v1
- Fixed: Tailwind was imported but never installed (UI was unstyled). Replaced with a hand-written CSS design system.
- Fixed: unpinned `latest` dependencies, mobile nav hiding pages, hard-coded dashboard numbers, canned mentor, `alert()` saves.
- Real data layer: accounts, workspaces, undo on delete, export/import, persisted in localStorage.
- All pages functional: Goals (milestones), Skills (radar + gaps), Roadmap (career tracks), Tasks, Projects (drag-and-drop board), Mentor, Profile.
- Advanced CSS: `light-dark()` theming, `@property` animated border, container queries, `:has()`, `@starting-style`, scroll-driven nav, native `<dialog>`, `color-mix()`.
- Ctrl/Cmd+K command palette, toasts, light/dark/system theme, accessible forms.

## AI mentor
Works offline with a built-in coach. To use Claude, copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY`.

## Going to production
Accounts and data live in the browser only (not secure, not multi-device). For a real product replace `lib/db.ts` with a backend (e.g. Postgres + Auth.js) and add rate limiting to `app/api/mentor`.
