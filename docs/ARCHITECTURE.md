# MathMentor PH — System Architecture & Design

> Status: **Design baseline v1** (2026-12-05). Covers the "First Task" deliverables of the master prompt.
> Scope decision (from product owner): build the **frontend-first initial phase** now, with no backend
> required, while keeping the full end-state architecture designed so the backend slots in without rewrites.

---

## 1. Executive Summary

MathMentor PH is a mathematics learning and teacher-preparation platform for BSEd Mathematics students and
secondary learners in the Philippines. The end state is a Next.js + Supabase application with a curriculum
CMS, assessment engine, mastery analytics, a verified step-by-step solver, an interactive math lab, an AI
tutor, and a future-teacher toolkit.

**Key architectural decision:** every feature talks to data through a small **repository layer**
(`src/lib/data/*`). In the initial phase the repositories read **typed static content** (curriculum) and
**browser `localStorage`** (progress, notebook, settings). When the backend phase starts, Supabase-backed
implementations replace them behind the same interfaces. UI components never import a data source directly.

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Build Supabase now | Real auth/sync from day one | Blocks UI work on infra; product owner asked to defer | ✗ |
| Frontend-only with ad-hoc mocks | Fast | Mock data leaks into UI, painful migration, fake stats | ✗ |
| **Frontend-first behind repository interfaces** | Fast, honest data, clean swap to Supabase | Progress is per-browser until backend lands | ✓ |

---

## 2. System Architecture

### 2.1 End-state

```
┌──────────────────────────── Browser ────────────────────────────┐
│ Next.js App Router (RSC + Client Components)                     │
│  • KaTeX rendering  • JSXGraph/Desmos lab  • Recharts analytics  │
└──────────────┬───────────────────────────────────────────────────┘
               │ HTTPS (RSC payloads, Server Actions, Route Handlers)
┌──────────────▼──────────────── Vercel ──────────────────────────┐
│ Server Components / Server Actions / Route Handlers              │
│  • Data Access Layer (auth check on every call)                  │
│  • Grading service (answer keys never sent to client)            │
│  • Solver service (symbolic engine → verified steps)             │
│  • AI gateway (OpenAI, server-only key, rate limit, logging)     │
└───────┬─────────────────────┬────────────────────┬──────────────┘
        │                     │                    │
┌───────▼──────┐   ┌──────────▼─────────┐   ┌──────▼──────┐
│ Supabase Auth│   │ Supabase Postgres  │   │ OpenAI API  │
│ (email, OAuth│   │ + RLS + Storage    │   │ (tutor,     │
│  Google)     │   │                    │   │  generators)│
└──────────────┘   └────────────────────┘   └─────────────┘
```

### 2.2 Initial phase (implemented now)

```
Browser ──► Next.js (static/prerendered pages)
             │
             ├─ src/content/**      typed curriculum, lessons, word problems (versioned in git)
             ├─ src/lib/data/*      repositories (static content + localStorage stores)
             └─ src/lib/math/*      pure, tested math/mastery/streak logic
```

No secrets, no network calls, deployable to Vercel as-is.

### 2.3 Layering rules

1. `app/**` (routes) → `components/**` and `lib/data/**` only.
2. `components/**` never import `content/**` directly — they receive data via props or repositories.
3. `lib/math/**` and `lib/mastery/**` are pure functions (no React, no I/O) → unit-tested.
4. Anything touching secrets lives in `server-only` modules (backend phase).

---

## 3. Application Sitemap

```
/                              Landing (product overview, entry to app)
/dashboard                     Learning dashboard
/curriculum                    Departments A–J
/curriculum/[department]       Subjects in a department (+ stage tags)
/curriculum/[department]/[subject]            Topics/modules of a subject
/curriculum/[department]/[subject]/[lesson]   Lesson reader (12-section model)
/word-problems                 Word Problem Mastery: categories + difficulty
/word-problems/[problem]       Structured 10-part solution walkthrough
/tutor                         AI Tutor (6 modes)                 — backend phase
/lab                           Mathematics Lab index               — Phase 5
/exams                         Examination Center                  — Phase 3
/notebook                      Digital Notebook (local in initial phase)
/teacher-toolkit               Teacher Toolkit index               — Phase 7
/progress                      Progress & mastery analytics
/settings                      Profile, language, theme, mastery thresholds, data reset
(backend phase) /login /signup /auth/callback /admin/curriculum
```

---

## 4. Database Relationship Design (backend phase)

PostgreSQL on Supabase. UUID PKs (`gen_random_uuid()`), `created_at`/`updated_at` timestamptz on all tables,
`text + CHECK` constraints instead of Postgres enums (enums cannot drop values; curriculum must stay editable).

### 4.1 ERD

```
auth.users 1─1 profiles
                │
departments 1─* subjects 1─* modules 1─* lessons 1─* lesson_content
                  │   *─* grade_levels (subject_grade_levels)
                  │                         lessons *─* grade_levels (lesson_grade_levels)
                  │                         lessons *─* curriculum_standards (lesson_standards)
curriculum_frameworks 1─* curriculum_standards
lessons 1─* formulas      lessons 1─* examples      lessons 1─* exercises *─1 questions
questions 1─* question_options     questions 1─1 question_answer_keys (server-only)
assessments 1─* assessment_questions *─1 questions
profiles 1─* assessment_attempts 1─* student_answers *─1 questions
profiles 1─* learning_progress *─1 lessons
profiles 1─* topic_mastery *─1 modules          (topic = module)
profiles 1─* bookmarks / notebook_entries / study_sessions / teaching_resources
profiles 1─* ai_conversations 1─* ai_messages
profiles 1─* rate_limit_events
```

### 4.2 Table specification (abridged)

| Table | Key columns | Notes |
| --- | --- | --- |
| profiles | id (=auth.users.id), display_name, role(student/teacher/admin), preferred_language(en/fil), academic_level, mastery_thresholds jsonb | Trigger blocks self role change |
| departments | code (A–J) uniq, slug uniq, name, description, sort_order, is_published | |
| subjects | department_id, slug uniq, name, stage(junior_high/senior_high/college/supplementary/foundational), is_published | |
| grade_levels | code (G7…G12, COLLEGE, SUPP), stage, sort_order | |
| curriculum_frameworks | code (DEPED_MATATAG, DEPED_K12, CHED_CMO_75_2017), issuer, reference_url | |
| curriculum_standards | framework_id, code **nullable**, description, verification_status(verified/unverified), source_reference | Never invent codes |
| modules | subject_id, slug, title, sort_order | A module is a **topic** for mastery |
| lessons | module_id, slug, title, difficulty, estimated_minutes, review_status(draft/ai_unreviewed/in_review/approved), is_published | |
| lesson_content | lesson_id, section_type (12 sections), sort_order, body_md, body_md_fil, data jsonb | Markdown + LaTeX |
| formulas | subject_id, lesson_id?, name, latex, variables jsonb | Feeds formula collections |
| examples | lesson_id, problem_md, steps jsonb[{action, latex, justification}], answer_md, verification_md | |
| questions | subject_id, module_id, lesson_id?, type, difficulty, stem_md, word_problem jsonb?, source(authored/ai/template), verification_method(symbolic/numeric/human), review_status | |
| question_options | question_id, label, body_md, sort_order | **No `is_correct` here** |
| question_answer_keys | question_id PK, correct_option_ids, answer jsonb, solution_md | No client SELECT policy; graded server-side |
| exercises | lesson_id, question_id, sort_order | Lesson ↔ question bank link |
| assessments | type(lesson_quiz/practice/exam/diagnostic), subject_id?, time_limit_minutes, randomize, question_count, owner_id? | |
| assessment_questions | assessment_id, question_id, points, sort_order | |
| assessment_attempts | user_id, assessment_id, status, started_at, submitted_at, score, max_score, question_order uuid[] | Users SELECT own; writes via server |
| student_answers | attempt_id, question_id, response jsonb, is_correct, points_awarded | Users cannot set `is_correct` |
| learning_progress | user_id, lesson_id, status, progress_percent, last_accessed_at, completed_at | User-writable (does not drive mastery) |
| topic_mastery | user_id, module_id, subject_id, weighted_correct, weighted_attempted, evidence_count, mastery_percent | Server-computed only |
| bookmarks | user_id, lesson_id? / question_id? (exactly one) | |
| notebook_entries | user_id, subject_id?, lesson_id?, kind(note/formula/solved_problem/observation), title, body_md, tags[] | |
| study_sessions | user_id, activity, subject_id?, lesson_id?, started_at, duration_seconds | Streak + time tracking |
| ai_conversations / ai_messages | mode (6 modes), language; role, content, model, token_usage | |
| teaching_resources | owner_id, type, content jsonb, is_ai_generated, review_status, visibility | Must be reviewed before "ready" |
| rate_limit_events | user_id, bucket, created_at | Postgres-backed limiter for serverless |

### 4.3 RLS policy model

| Data class | anon | authenticated | admin |
| --- | --- | --- | --- |
| Published curriculum | SELECT | SELECT | ALL |
| Answer keys | — | — (server/service role only) | ALL |
| User-owned (notes, bookmarks, progress, sessions, conversations, resources) | — | ALL where `user_id = auth.uid()` | — |
| Grading outputs (attempts, answers, mastery) | — | SELECT own | ALL |

Indexes: every FK; `(user_id, lesson_id)` unique on learning_progress; `(user_id, module_id)` unique on
topic_mastery; `(user_id, started_at desc)` on study_sessions; `(subject_id, difficulty, review_status)` on questions.

---

## 5. Folder Structure

```
MathMentor-PH/
├─ docs/                     ARCHITECTURE.md, CHECKLIST.md, CONTENT_GUIDE.md
├─ public/
├─ src/
│  ├─ app/                   routes (see sitemap)
│  ├─ components/
│  │  ├─ ui/                 design-system primitives (shadcn-style)
│  │  ├─ layout/             sidebar, mobile nav, page header, theme toggle
│  │  ├─ math/               KaTeX renderer, math-aware markdown
│  │  ├─ curriculum/         department/subject cards, lesson sections
│  │  ├─ word-problems/      10-part solution view
│  │  ├─ dashboard/ progress/ notebook/ settings/
│  │  └─ shared/             empty state, feature status, stage badge
│  ├─ content/               curriculum data (departments, lessons, word problems)
│  ├─ lib/
│  │  ├─ data/               repositories (static + localStorage; Supabase later)
│  │  ├─ mastery/            mastery computation + thresholds
│  │  ├─ progress/           streak, time aggregation
│  │  └─ utils.ts
│  └─ types/                 domain types (curriculum, progress)
└─ supabase/                 migrations + seed (backend phase)
```

---

## 6. External APIs & Cost Estimates (indicative, verify at purchase time)

| Service | Purpose | Free tier | Paid when | Notes |
| --- | --- | --- | --- | --- |
| Vercel | Hosting | Hobby (non-commercial) | Pro per seat/month for commercial use | Initial phase fits Hobby |
| Supabase | DB, Auth, Storage | Free project (pauses when idle, limited DB size) | Pro per project/month | Needed from backend phase |
| OpenAI API | AI tutor, generators | None (usage-billed) | Per token | Control via small default model, max tokens, per-user daily limits |
| Desmos API | Graphing | Free for non-commercial w/ API key agreement | Commercial needs partnership | **Prefer JSXGraph** (LGPL/MIT, no key) |
| JSXGraph | Geometry/graphing | Open source | — | Default choice for lab |
| KaTeX | Math rendering | Open source (MIT) | — | Implemented |
| Symbolic engine | Solver verification | mathjs (Apache-2.0) / nerdamer / SymPy service | Self-host cost if SymPy | Decide in Phase 4 |

Cost guardrails (AI): per-user daily message cap, conversation summarization, server-side model allow-list,
token usage stored per message for monitoring.

---

## 7. Curriculum Content Model

```
Department (A–J)
 └─ Subject           stage: foundational | junior_high | senior_high | college | supplementary
     └─ Module/Topic  unit of mastery
         └─ Lesson    12 ordered sections
             ├─ objectives · introduction · concept · definitions · formulas · examples
             ├─ visual · common_mistakes · applications · practice · quiz · summary
             └─ tags: grade levels, verified standards (code nullable), review_status
Word Problem          category, difficulty, 10 structured parts, verification
Question              type, difficulty, classification, answer key (server-only), verification method
```

Rules:
- Text is Markdown with `$inline$` / `$$display$$` LaTeX, rendered with KaTeX.
- Every lesson/question has `reviewStatus`; anything not `approved` shows a visible review label.
- Stage tags distinguish JHS, SHS, College BSEd and supplementary. A stage tag is a classification,
  **not** a claim of a DepEd/CHED competency. Competency codes are added only when verified.
- Content lives in `src/content/` now (git-versioned, reviewable in PRs) and migrates 1:1 to the
  `lessons`/`lesson_content` tables later, so it stays editable without code changes.

---

## 8. Mastery Model

Mastery is computed from **assessment evidence**, never from lessons completed.

```
weight(difficulty) = beginner 1 · intermediate 1.5 · advanced 2 · challenge 2.5
accuracy           = Σ weight·correct / Σ weight·attempted
confidence         = min(1, evidence_count / MIN_EVIDENCE)     (MIN_EVIDENCE = 10)
mastery_percent    = round(100 · accuracy · confidence)
```

Below 3 answered questions the level is **"Not enough evidence"**. Thresholds default to
0–49 Needs Improvement · 50–69 Developing · 70–84 Proficient · 85–100 Advanced and are user-configurable
(validated to be strictly increasing). Implemented in `src/lib/mastery/`.

---

## 9. Development Roadmap

| Phase | Deliverables | Status |
| --- | --- | --- |
| 1 Foundation (frontend-first) | Design system, app shell & nav, dashboard, settings, local stores, architecture docs | **This delivery** |
| 2 Curriculum | Full curriculum map A–J, lesson reader, KaTeX, initial lessons | Map + 2 sample lessons delivered; content authoring continues |
| 3 Learning & Assessment | Question bank, quizzes, exams, grading, mastery analytics | Planned |
| 4 Problem Solving | Symbolic solver, verified steps, word-problem solver | Word-problem walkthrough format delivered |
| 5 Interactive Math | JSXGraph lab: functions, geometry, calculus, probability | Planned |
| B Backend | Supabase schema/RLS, auth, migrate repositories, sync local data | Planned (designed above) |
| 6 AI Tutor | Server-side OpenAI gateway, 6 modes, rate limiting | Planned (requires B) |
| 7 Teacher Toolkit | Lesson plan/quiz/rubric builders with review gate | Planned |
| 8 QA | Math validation, a11y, responsive, security, perf | Continuous |
| 9 Deployment | Vercel + Supabase production config | Initial phase deployable now |

## 10. Minimum Viable Product

1. Auth + profile (backend phase B).
2. Curriculum browser A–J with at least one complete module per SHS core subject.
3. Lesson reader with KaTeX and practice questions with explanations.
4. Lesson quizzes with server-side grading → mastery per topic.
5. Dashboard + progress page driven by real evidence.
6. Word Problem Mastery with ≥ 5 categories × 4 difficulties, structured solutions.
7. Notebook (notes + bookmarks).

Deferred past MVP: AI tutor, math lab beyond function plotter, teacher toolkit generators, Filipino translations.

## 11. Risks

| Risk | Severity | Mitigation |
| --- | --- | --- |
| Mathematical errors in content | High | Review status on every item; deterministic verification in tests; human review before `approved` |
| Unverified curriculum codes | High | Nullable codes + `verification_status`; never fabricate |
| AI hallucinated solutions | High | Label AI output; verify with symbolic engine; never mark AI output "verified" |
| Answer keys leaking to client | High | Separate `question_answer_keys` with no client policy; server grading |
| Local-only progress lost | Medium | Clearly labelled "stored on this device"; export/import + sync on backend migration |
| Content volume (10 departments) | Medium | Content-as-data, authoring guide, prioritize MVP subjects |
| Framework churn (Next 16 Cache Components) | Low | Follow bundled docs; keep pages static where possible |
| Desmos licensing | Medium | Default to JSXGraph |
