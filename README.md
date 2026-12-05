# MathMentor PH

An interactive mathematics learning and teacher-preparation platform for **BSEd Mathematics students** and
**secondary mathematics learners in the Philippines** — from foundations through calculus and advanced college
mathematics, with word-problem mastery and a teaching laboratory.

> **Current stage: initial frontend phase.** The app runs with **no backend**: curriculum content is typed
> data in the repository, and learner progress is stored in the browser. The full end-state architecture
> (Supabase, AI tutor, examinations) is designed in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and plugs
> in behind the existing repository layer.

## Use it on a phone

MathMentor PH installs on iPhone and Android as a home-screen app that works offline (no app store needed).
See **[docs/INSTALL_ON_PHONE.md](docs/INSTALL_ON_PHONE.md)**: deploy free on Vercel, open the link on the phone,
and choose *Add to Home Screen*.

## What works today

| Area | Status |
| --- | --- |
| App shell, responsive sidebar + mobile bottom bar, dark mode | ✅ |
| Installable phone app (PWA): home-screen icon, full-screen, offline, install guide in-app | ✅ |
| Curriculum map: 10 departments, 40 subjects, 264 topics, stage-tagged (JHS / SHS / College), with search | ✅ |
| Lesson reader (12-section model, KaTeX math, worked examples with justifications, graphs) | ✅ 15 lessons in 9 departments |
| Practice exercises + lesson quizzes with instant feedback | ✅ |
| Word Problem Mastery: 10-part structured solutions, category and difficulty filters | ✅ 21 problems, all 18 categories, all 4 levels |
| Dashboard: mastery, streak, study time, continue learning / up next, daily challenge, recommendations | ✅ |
| Progress: subject/topic mastery from answer evidence, 14-day activity chart | ✅ |
| Notebook: notes, formulas, solved problems, observations, bookmarks | ✅ (device-local) |
| Settings: name, language preference, theme, configurable mastery thresholds, export/import/reset | ✅ |
| Mathematics Lab: graph up to 3 functions (sliders, trace, table, zoom); secant→tangent derivative explorer; Riemann sums explorer; binomial & normal probability explorer; triangle explorer (draggable vertices, centers, Euler line); lessons deep-link into it (offline) | ✅ |
| Practice exams: timed or untimed, shuffled questions and choices, answer review, history, feeds mastery | ✅ (graded on device) |
| Teacher Toolkit: objective builder (ABCD + Bloom's checks), lesson-plan builder (4A's / 5E / DLL A–J, pre-fill from lessons, review gate, print/export), printable multi-version quizzes with keys, rubric builder with weighted scoring, classroom activity planner, demonstration checklist + rehearsal timer | ✅ (device-local) |
| AI Tutor | 🗓 Planned page describing scope & phase (needs the backend) |

See [`docs/CHECKLIST.md`](docs/CHECKLIST.md) for the full development checklist.

## Tech stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · shadcn-style UI primitives (Radix) ·
Lucide icons · KaTeX (server-rendered) · next-themes · Vitest.
Planned: Supabase (Postgres, Auth, Storage), OpenAI API (server-side), JSXGraph, Recharts.

## Getting started

Requirements: Node.js 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. No environment variables are needed in this phase.

### Quality checks

```bash
npm run check
```

Runs ESLint, the TypeScript check, and the unit tests. The tests include:

- mastery, streak, and dashboard-summary logic;
- local data persistence and repair of corrupted data;
- **content validation** — every LaTeX string must render under KaTeX strict mode, every lesson must have all
  12 sections, every word problem all 10 parts;
- **mathematical verification** — every numerical claim in the authored lessons and word problems is
  independently recomputed.

### Production build

```bash
npm run build
```

```bash
npm start
```

## Deployment (Vercel)

1. Push this repository to GitHub.
2. In Vercel, **Add New → Project**, import the repository. The Next.js preset is detected automatically.
3. Deploy. No environment variables are required for the initial phase.

Environment variables for the backend phase (to be added then, never committed):
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only),
`OPENAI_API_KEY` (server only).

## Project structure

```
src/
  app/                 routes — (app)/ holds everything inside the app shell
  components/          ui/ primitives, layout/, math/, curriculum/, dashboard/, …
  content/             curriculum map, lessons, word problems (content as data)
  lib/data/            repositories: static content + localStorage store (Supabase later)
  lib/mastery/         mastery computation and thresholds
  lib/progress/        streaks, time, learner summary
  types/               domain types
docs/                  architecture, checklist, content authoring guide
```

## Adding content

Lessons and word problems are added without touching application code — see
[`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md).

## Data and privacy

In this phase all learner data stays in the browser's `localStorage` on the learner's device. Nothing is sent
to a server. Use **Settings → Export backup** to move data between devices.

## Curriculum references

DepEd MATATAG Curriculum, DepEd K to 12 Mathematics Curriculum Guide, CHED CMO No. 75, s. 2017. Level tags are
classifications, not official competency codes; codes are added only after verification. MathMentor PH is not
an official DepEd or CHED product.
