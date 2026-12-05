# Content Authoring Guide

Curriculum content is data, not code. Adding a lesson or word problem never requires changing a component.

## Writing math

- Text fields accept light Markdown: blank line = new paragraph, `**bold**`, `*italic*`.
- Inline math: `$x^2 + 1$`. Display math: `$$\frac{a}{b}$$`. In TypeScript strings, escape backslashes: `"$\\frac{a}{b}$"`.
- Fields named `latex`, `equation`, or `symbol` are pure LaTeX (no `$`).
- Write pesos as `₱` **outside** math. Write a literal dollar sign as `\$`.

## Adding a lesson

1. Create `src/content/lessons/<slug>.ts` exporting a `Lesson` (see `src/types/curriculum.ts`). All 12 sections are required.
2. Register it in `src/content/lessons/index.ts`.
3. Declare it on its topic in `src/content/departments.ts`, e.g. `{ "quadratic-formula": ["solving-quadratics-with-the-quadratic-formula"] }`.
4. Set `reviewStatus: "in_review"` until a mathematics educator approves it; then `"approved"`.
5. Standards: use `code: null, verified: false` unless the code was checked against the official issuance.
6. Add independent numerical checks for every computed claim to `src/content/content.test.ts`.
7. Run `npm run check`.

## Adding a word problem

Add an entry to `src/content/word-problems/index.ts` with all 10 parts (statement, given, unknown, variables,
translation, equation, steps, final answer, verification, real-world meaning). Add its numerical check to the
"word problems" test.

## Practice and quiz questions

- `correctIndex` is zero-based. Choices must be distinct.
- Distractors should reflect real misconceptions (e.g. the sign error on `-b`), not random numbers.
- Every explanation shows the computation, not just the answer.

## Review states

| Status | Meaning | Shown as |
| --- | --- | --- |
| `draft` | Being written | Draft |
| `ai_unreviewed` | AI-generated, not reviewed | AI-generated · not reviewed |
| `in_review` | Automated checks pass; awaiting expert | Pending expert review |
| `approved` | Reviewed by a mathematics educator | Expert reviewed |
