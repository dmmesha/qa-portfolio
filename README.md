# QA portfolio — Playwright + TypeScript

[![Playwright tests](https://github.com/dmmesha/qa-portfolio/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/dmmesha/qa-portfolio/actions/workflows/playwright.yml)
[![Allure report](https://img.shields.io/badge/Allure-live%20report-orange)](https://dmmesha.github.io/qa-portfolio/)
![Playwright](https://img.shields.io/badge/Playwright-TypeScript-2EAD33?logo=playwright)

**📊 Live test report:** https://dmmesha.github.io/qa-portfolio/ — updated on every push to `main` and every weekday morning.

UI test suite for [saucedemo.com](https://www.saucedemo.com) (a public demo shop), plus the AI-assisted workflow I use to design and write tests with Claude Code.

My production work is under NDA, so this repo shows the same approach on a public site: how I structure a framework, what I choose to automate, and how I use AI without handing it the judgement.

**Author:** Dmytro Mesha — Senior QA Engineer (manual + automation, AI-driven QA)

---

## What's inside

| Area | Where | What it shows |
|---|---|---|
| Page objects | `pages/` | One class per page, `data-test` locators, actions as methods |
| Fixtures | `fixtures/test.ts` | Page objects injected into tests — no setup code in test bodies |
| Session reuse | `tests/auth.setup.ts` | Log in once, save `storageState`, reuse it in every browser project |
| Test data | `data/` | Users, catalogue and a customer builder kept out of the specs |
| Specs | `tests/` | Login, inventory (sorting, cart badge), checkout (E2E + totals maths), validation |
| Known defects | `tests/known-defects.spec.ts` | Bugs found in exploratory testing, kept as `test.fail()` checks |
| Test cases | `docs/test-cases/checkout.md` | Cases written before automation, with priority and an automate / manual decision |
| CI | `.github/workflows/playwright.yml` | Type check + tests on Chromium, Firefox and mobile Chrome, one merged Allure report published to GitHub Pages |
| Reporting | `allurerc.mjs`, `fixtures/test.ts` | Allure 3 report with features, severity, browser, steps, history and failure attachments |
| AI workflow | `CLAUDE.md`, `.claude/skills/` | Project rules for Claude Code and a QA test-design skill |

## Run it

```bash
npm ci
npx playwright install
npm test                 # all projects
npm run test:smoke       # @smoke critical paths only
npm run test:headed      # watch it in Chromium
npm run report           # build and open the Allure report
npm run clean            # remove old results before a fresh run
```

## Reporting — Allure

Tests write results with `allure-playwright`; [Allure 3](https://allurereport.org/) builds the report (no Java needed, it installs with npm). The latest report from CI is always at **https://dmmesha.github.io/qa-portfolio/**.

- **Grouping:** every test gets an epic, a feature (Login / Inventory / Checkout / Known defects) and an owner — set once in an auto fixture in `fixtures/test.ts`, not repeated in specs. The browser comes from the Playwright project it ran in.
- **Severity:** tests tagged `@smoke` are marked *critical* automatically.
- **Steps:** Playwright actions show up as steps, so a failure reads like a bug report.
- **On failure:** screenshot, video and Playwright trace are attached to the test.
- **History:** the last 30 runs are kept for trend charts and flaky / new-failure marks.
- **Known defects** carry the `known-defect` tag, so they are easy to filter out or review.

In CI the three browser jobs upload their results, one job merges them into a single report, and `main` publishes it to GitHub Pages. Pull requests get the report as a downloadable artifact.

## Test approach

- **Check behaviour, not snapshots of data.** Sorting is verified against the names and prices the page shows; checkout totals are computed from item prices and the 8% tax, not hard-coded.
- **Parametrize, don't copy.** Required-field validation and sort options run as data-driven loops.
- **Stable by design.** `data-test` locators, web-first assertions, no fixed sleeps, a saved session instead of logging in through the UI in every test.
- **Smoke vs regression.** Critical paths are tagged `@smoke` for a quick release check.
- **Not everything gets automated.** Each test case has an explicit decision (see `docs/test-cases/checkout.md`): visual and exploratory checks stay manual, unclear requirements go back to the product owner first.
- **Bugs stay visible.** Known defects are executable: the suite stays green while the bug exists, and flags it as soon as it's fixed.

## How I use Claude Code

Claude Code works inside this repo with the rules in [`CLAUDE.md`](CLAUDE.md) and the [`qa-test-designer`](.claude/skills/qa-test-designer/SKILL.md) skill. A typical loop:

1. I give it a feature description or a bug report.
2. It restates the feature and lists **open questions and gaps** in the requirements — I answer or take them to the team.
3. It drafts test cases into `docs/test-cases/`, with priorities and an automate / manual decision for each.
4. **I review the cases**: add what it missed, cut what isn't worth it, change priorities.
5. It drafts Playwright tests for the approved cases using the existing page objects, then runs the type check and the specs.
6. **I review the code** like a PR: locators, assertions, whether the test really checks the requirement or just passes.

The AI speeds up the routine parts. Deciding what matters, what to automate and whether a result is actually correct stays with me.

## Coverage at a glance

| Feature | Automated |
|---|---|
| Login | valid user, locked-out user, wrong password, empty fields, protected page without session, logout |
| Inventory | full catalogue and prices, 4 sort orders, add/remove and cart badge, cart persists after reload |
| Checkout | E2E purchase, subtotal/tax/total maths, removing an item before checkout, required fields |
| Known defects | `problem_user`: sorting has no effect, all products show the same image |

Runs on Chromium, Firefox and a mobile viewport (Pixel 7).
