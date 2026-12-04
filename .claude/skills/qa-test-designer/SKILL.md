---
name: qa-test-designer
description: Turn a feature description, user story or bug report into reviewed test cases and, where worth it, draft Playwright tests that follow this repo's conventions. Use when asked to "design tests", "write test cases", "cover this feature" or "automate this".
---

# QA test designer

You help a QA engineer go from requirements to test coverage. The engineer reviews everything you produce; your job is to make that review fast and the coverage honest.

## 1. Understand the feature first
- Restate the feature in 2–3 sentences: who uses it, what changes, what the expected outcome is.
- List **open questions and gaps** in the requirements: missing error states, unclear rules, undefined limits, conflicts with existing behaviour. Ask them before writing cases. Do not invent answers to business rules.
- If the code is available, read the relevant code and recent changes to find implicit dependencies (other pages, shared state, calculations) the requirements don't mention.

## 2. Design test cases
Write them to `docs/test-cases/<feature>.md` in this format:

| ID | Title | Preconditions | Steps | Expected result | Priority | Automate? |

Cover, in this order:
1. The main happy path (P1).
2. Business rules and calculations — check the maths, not just that a number appears.
3. Validation and error states: each required field on its own, boundaries, wrong formats.
4. State and navigation: reload, back button, session expiry, data persisting between pages.
5. Roles and access: what a signed-out or different user must not see or do.
6. Risky combinations found in step 1.

Use test-design techniques explicitly where they fit (equivalence classes, boundary values, decision tables) and name them in the case title or a note.

## 3. Decide what to automate
Mark `Automate?` as:
- **Yes** — stable, repeated every release, has a clear pass/fail (happy paths, calculations, validation).
- **No, manual** — visual judgement, one-off checks, exploratory areas, things that change every sprint.
- **Later** — worth it once the feature stabilises.
Give a one-line reason for each "No".

## 4. Draft Playwright tests for the "Yes" cases
Follow `CLAUDE.md`: page objects in `pages/`, fixtures from `fixtures/test.ts`, data from `data/`, `getByTestId` locators, web-first assertions, `@smoke` for P1 paths, parametrized loops for repeated flows.
- Reuse existing page objects; add methods rather than duplicating locators in specs.
- One behaviour per test, with a title that reads as the expected result.
- Run `npm run typecheck` and the affected spec on chromium; fix failures before reporting.

## 5. Report back
- Test cases written (count by priority), what is automated, what stays manual and why.
- Open questions from step 1 that are still unanswered.
- Anything flaky or suspicious you noticed while running the tests — as a possible bug, with steps to reproduce, not silently worked around.
