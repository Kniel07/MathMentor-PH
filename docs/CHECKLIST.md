# Development Checklist

Legend: ✅ done · 🟡 partial · ⬜ not started

## Phase 1 — Foundation (frontend-first)

- ✅ Project setup (Next.js 16, TypeScript, Tailwind 4, ESLint, Vitest)
- ✅ Design system: tokens (indigo / blue / violet), light + dark, Button, Card, Badge, Input, Select, Textarea, Progress
- ✅ Main navigation in specified order; desktop sidebar; mobile top bar + bottom tabs + menu sheet; skip link
- ✅ Learning dashboard driven by real learner data, with empty states
- ✅ Repository layer (`src/lib/data`) isolating data sources
- ✅ Local learner store with defensive parsing, cross-tab sync, export / import / reset
- ✅ Settings: name, language preference, theme, mastery thresholds (validated)
- ✅ Installable PWA: manifest, icons (incl. maskable + Apple touch), service worker precaching every page for
  offline use, persistent-storage request, iOS/Android install guidance, safe-area support, no iOS input zoom
- ✅ Architecture, sitemap, ERD, folder structure, API costs, content model, roadmap, MVP (docs/ARCHITECTURE.md)
- ⬜ Authentication — deferred to Backend phase (product owner decision)
- ⬜ Database — designed; implementation deferred to Backend phase

## Phase 2 — Curriculum

- ✅ Department → subject → topic map for all 10 departments, stage-tagged
- ✅ Lesson model (12 sections) and reader with KaTeX, table of contents, bookmarking, completion
- ✅ Framework references without invented competency codes
- ✅ Curriculum search (subjects, topics, lessons; works offline)
- ✅ Lesson graphs from data (function plots, right-triangle diagrams), checked by tests
- 🟡 Lesson content: 15 of 264 topics — GCF & LCM, linear equations, quadratic formula, Pythagorean theorem,
  right-triangle trigonometry, composition of functions, mean/median/mode, permutations & combinations, binomial distribution, normal distribution & z-scores,
  introduction to limits, derivative rules, Riemann sums & the definite integral, modular arithmetic, writing learning objectives (Word Problem Mastery uses problems instead of lessons)
- ⬜ Filipino translations
- ⬜ Verified DepEd/CHED competency codes per lesson

## Phase 3 — Learning & Assessment

- ✅ Practice exercises and lesson quizzes (multiple choice) with explanations
- ✅ Evidence-based mastery (first attempt, difficulty-weighted, confidence-discounted, configurable levels)
- ✅ Progress page: subject/topic mastery, 14-day activity chart with table view
- ⬜ Question bank beyond lesson items; other question types
- ✅ Practice exams: timed/untimed, randomized questions and choices, review, attempt history, mastery evidence
- ⬜ Server-graded examinations (keys never sent to the browser) — Backend phase

## Phase 4 — Problem Solving

- ✅ 10-part word-problem format with verification (21 problems covering all 18 categories and all 4 difficulty levels)
- ⬜ More Challenge-level problems (currently 1)
- ⬜ Randomized problem generation with validity constraints
- ⬜ Symbolic equation solver with verified steps

## Phases 5–9

- ✅ Mathematics Lab: function grapher (safe evaluator with parameters and implicit multiplication,
  sliders, trace, table of values, zoom and window presets); graph colours validated for colour-vision deficiency
- ✅ Lab: derivative explorer (secant → tangent with animated h, numerical f′ graph, convergence table)
- ✅ Lab: Riemann sums explorer (left/right/midpoint/trapezoid, signed area, Simpson reference, convergence table)
- ✅ Lessons link into a pre-configured Lab tool (shareable `/lab?tool=…` URLs)
- ✅ Lab: probability explorer (binomial bars with event highlighting, table view, normal approximation with
  continuity correction; normal curve areas, z-scores, empirical-rule presets)
- ✅ Lab: triangle explorer (drag or type vertices; medians, perpendicular bisectors, angle bisectors, altitudes;
  G, O, I, H; circumcircle, incircle; Euler line; measurements and classification)
- ⬜ Backend: Supabase schema + RLS, auth, sync local data on first sign-in
- ⬜ AI Tutor (server-side, rate-limited)
- ✅ Teacher Toolkit (offline, no AI): objective builder, lesson-plan builder with review gate, quiz generator, rubric builder; print styles
- ✅ Teacher Toolkit: classroom activity planner (9 strategies, add to plan), demonstration checklist and rehearsal timer
- 🟡 QA: unit + content + math verification tests; responsive check of all pages; no console errors
- 🟡 Deployment: Vercel-ready, no secrets required

## Known limitations of this phase

- Progress is per browser/device until the backend phase. On iPhone, deleting the home-screen app deletes its data.
- The offline page list is generated at build time; pages added later are cached after the next update.
- Answer keys ship with static content; server-side grading arrives with the Examination Center.
- With Cache Components, unknown URLs render the 404 page with `noindex` but an HTTP 200 status (streaming).
- Notebook entries show raw text; formatted math preview is planned.
- Lesson content is marked "Pending expert review" until a mathematics educator approves it.
