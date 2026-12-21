# Harness process: shipping a feature with Claude

How a new team member takes one feature from idea to merged PR in league-fe, working with Claude
Code and the agent harness. Read this once, then follow the steps.

The rule behind every step: **people decide and confirm; Claude builds and keeps the records.**
Claude never marks a screen `pass` from code checks alone, and never commits, pushes or branches
unless you ask.

The process follows the
[Learn Harness Engineering](https://github.com/walkinglabs/learn-harness-engineering) course. See
[Background](#6-background) for the lectures behind each part.

## Contents

1. [What you need once](#1-what-you-need-once)
2. [The files you will touch](#2-the-files-you-will-touch)
3. [Step by step](#3-step-by-step)
4. [Done checklist](#4-done-checklist)
5. [When something fails](#5-when-something-fails)
6. [Background](#6-background)

## 1. What you need once

| Need                 | How                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node 24 and pnpm 10  | `nvm use` (reads `.nvmrc`), then `corepack enable`                                                                                                            |
| Dependencies and env | `pnpm install`, then `cp .env.example .env.local`                                                                                                             |
| league-be running    | Start it locally on `http://localhost:9200`, with `FRONTEND_URL` set to `http://localhost:5174`. Without it the app stops at the login page                   |
| `jq`                 | `brew install jq`. The harness scripts read `features.json` with it                                                                                           |
| Claude Code          | Installed and signed in. Open the repo once and accept the workspace trust prompt                                                                             |
| The team's agents    | `planner`, `tracker`, `frontend-dev`, `tester` in [`.claude/agents/`](../../.claude/agents/), shipped with the repo. `~/.claude/agents/` is only the fallback |
| The design canvases  | Ask the designer to share each canvas with you on claude.ai. Claude reads them through your account                                                           |

Check it all at once:

```sh
bash scripts/init.sh
```

Every line should read `OK` or `WARN`. A `FAIL` stops the script; see
[When something fails](#5-when-something-fails).

## 2. The files you will touch

Each feature plan lives in its own folder, `plans/YYYYMMDD-HHMM-<name>/`. `plans/` is gitignored:
these files stay on your machine.

| File            | What it holds                                                                   | Who writes it                                      |
| --------------- | ------------------------------------------------------------------------------- | -------------------------------------------------- |
| `plan.md`       | Goal, scope, acceptance criteria, open questions                                | `planner` drafts it; you approve it                |
| `features.json` | One entry per feature: `acceptance`, `verify` steps, `status`, dated `evidence` | Each role sets only its own statuses (table below) |
| `handoff.md`    | Where the last session stopped and what comes next                              | Claude, at the end of every session; you read it   |

Who may set which status in `features.json`:

| Status                        | Set by                                          |
| ----------------------------- | ----------------------------------------------- |
| `not-started`, `blocked`      | `planner`                                       |
| `in-progress` → `implemented` | `frontend-dev` (the builder)                    |
| `pass`, `fail`                | `tester` or you, after doing the `verify` steps |
| `fail` from a code review     | `planner`, recording `tracker`'s verdict        |

Nobody sets `pass` on work they wrote. Evidence entries start with a date
(`"2026-12-18: what was checked and seen"`), and old entries are never edited.

A UI feature also names its design, so Claude builds from the real artboards rather than from a
description:

```json
"design": {
  "artifact": "https://claude.ai/artifact/3k2Te58qScB1xbT4QgvR2v",
  "artboards": ["PutUp", "PutUpWaiting"]
}
```

`artifact` is the canvas link. `artboards` are artboard names: open one on the canvas and its
name is the end of the URL (`…#artboard-PutUpWaiting`). Claude reads each one as
`project/<name>.dc.html`. The rules for using designs are in the Designs section of `CLAUDE.md`.

## 3. Step by step

### Step 1. Start from a clean, checked setup

```sh
git switch master && git pull
bash scripts/init.sh
```

Fix any `FAIL` before going on. If league-be shows `WARN`, start it now: you will need it in
Step 6.

### Step 2. Plan the feature with `planner`

```sh
claude --agent planner
```

Describe the feature in a few sentences and link the ticket. For UI work, give the canvas link
and the artboards each screen should match. `planner` will:

1. Read the code and the artboards, then ask you questions until every acceptance criterion is
   concrete. Answer with examples and numbers, not "like the usual".
2. Write `plans/<date>-<name>/plan.md` and `features.json`, with a `design` field on each UI
   feature.
3. Ask `tracker` to critique the plan, then show you the result.

**You:** read the plan and approve it, or correct it. No code is written before you approve.

Then check the feature file is valid:

```sh
bash scripts/check-features.sh
```

### Step 3. Create the branch

Claude doesn't create branches unless you ask, so do it yourself:

```sh
git switch -c feat/<name>
```

Optional: build in a worktree to keep `master` free. Plans stay in the main checkout, so from a
worktree run `bash ../league-fe/scripts/init.sh`.

### Step 4. Build one feature at a time

Two ways to run it. Both end with the feature at `implemented`.

| Way        | You                                                   | Use it when                                                   |
| ---------- | ----------------------------------------------------- | ------------------------------------------------------------- |
| A. Guided  | Prompt each step through `planner`                    | The feature is new to you, or likely to raise questions       |
| B. `/goal` | Set one goal; Claude works until its condition is met | The plan is approved and the feature's acceptance is concrete |

#### A. Guided

Tell `planner` to start. It hands one feature `id` at a time to `frontend-dev`. A feature that
needs a league-be change is set `blocked` and done in the league-be repo. For each feature,
the builder:

1. Sets it to `in-progress`.
2. For a UI feature, reads each artboard in its `design` field.
3. Writes the code. A hook formats and lint-fixes every file it edits.
4. Runs `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`.
5. Sets it to `implemented` with a dated evidence entry: files changed, checks run.

**You:** answer questions, and watch for scope creep. If the builder asks to change the plan,
decide or send it back to `planner`.

#### B. One `/goal` per feature

`/goal` keeps Claude working until a condition is met. A separate evaluator, not the session
doing the work, decides when it is met.

`/goal` doesn't create a plan or start `planner`. Plan first (Step 2) and approve it, then set
one goal per feature, usually in a plain `claude` session in this repo. Replace `<plan>` and
`<id>`:

```text
/goal Feature <id> in plans/<plan>/features.json is implemented with a new dated evidence entry; bash scripts/check-features.sh and pnpm format:check, lint, typecheck and test pass; the tracker agent reviewed the diff against its acceptance and reported PASS. Stop and say why if it needs a league-be change, a product decision, or the same error repeats 3 times.
```

For example, with `<plan>` = `20261210-2222-scorekeeping-screens` and `<id>` = `night-polling`.

Rules for a goal:

- **One feature per goal.** A goal that spans features gets slow and hard to review.
- **It stops at `implemented`, never `pass`.** The evaluator can't open the app on two phones.
  Step 6 still happens.
- **`tracker` is part of the condition,** so code review (Step 5) happens inside the goal.
- **Read the result before the next goal:** the diff, `tracker`'s report, the new evidence
  entry. A goal saves your typing, not your review.
- `/goal clear` stops it early. `/goal` needs a trusted workspace with hooks allowed, which
  league-fe has.

### Step 5. Code review by `tracker`

`planner` asks `tracker` to check the diff against each feature's `acceptance`. `tracker` reports
PASS, FAIL or UNVERIFIED per feature `id`, with `file:line` evidence. A FAIL goes back to the
builder, and Step 4 repeats.

**You:** read `tracker`'s report. It's the fastest way to understand what was built.

With way B, this review already happened inside the goal: read the report in the session.

### Step 6. Check it in the running app

`implemented` only means the code passes the checks. To reach `pass`, someone has to do the
feature's `verify` steps in the running app:

```sh
pnpm dev   # http://localhost:5174, with league-be running
```

- **`tester`** can do it: it runs the `verify` steps, takes screenshots into the plan folder,
  and sets `pass` or `fail` with evidence.
- **You** can do it: follow the `verify` steps, usually on 360–430 px viewports, in both EN and
  VI. Then ask Claude to record `pass` or `fail` with what you saw.

For a UI feature, the check includes putting the screen next to its artboards (open
`<canvas link>#artboard-<name>`) at the same width, in light and dark.

If the steps can't be run (league-be down, missing data), the feature stays `implemented`.

### Step 7. End every session with a handoff

Before you stop, even mid-feature, ask Claude to:

1. Update `features.json`.
2. Overwrite `handoff.md`: where the code is, what's done, what's next, blockers.
3. Run `bash scripts/check-features.sh`.

**Next session:** run `bash scripts/init.sh`, then tell Claude "read the handoff and continue".

### Step 8. Ship

1. Run what CI runs: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test`.
2. Ask Claude to commit. Messages follow Conventional Commits: `type(scope): lowercase subject`,
   for example `feat(match): poll the night page while a match is live`.
3. Push and open a PR against `master`. Fill in `.github/pull_request_template.md`; the
   `mr-description` skill can draft it from the diff.
4. Never bypass the husky hooks with `--no-verify`.

## 4. Done checklist

A feature is done when all of these hold:

- [ ] Every entry for it in `features.json` is `pass`, with dated evidence from the `verify` steps
- [ ] `tracker` reported PASS for it
- [ ] `bash scripts/check-features.sh` passes
- [ ] `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` pass
- [ ] Every new string is in both `en.json` and `vi.json`
- [ ] UI features match their artboards, in light and dark
- [ ] `handoff.md` says what's left, if anything
- [ ] The PR is open with the template filled in, and CI is green

## 5. When something fails

| Message                                          | Fix                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `FAIL: Node v…; package.json engines needs >=24` | `nvm use`                                                                                         |
| `WARN: Node v…, but .nvmrc pins 24`              | Fine locally. CI uses 24                                                                          |
| `FAIL: pnpm install --frozen-lockfile`           | The lockfile doesn't match `package.json`. Pull again, or ask who changed it                      |
| `WARN: league-be is not reachable`               | Start league-be. Without it nothing can be checked in the app                                     |
| `design needs artifact … and artboards …`        | Fix that feature's `design`: a claude.ai canvas link and at least one artboard name               |
| Claude can't read a design canvas                | Ask the designer to share it with you, or export the artboards as PNG into `plans/<plan>/design/` |
| `WARN: port 5174 is in use`                      | Stop the other dev server (often another worktree's)                                              |
| `FAIL: pnpm <check>`                             | Run that command on its own to see the errors                                                     |
| `FAIL <plan>: <feature>: …`                      | Fix that entry in `features.json`; the message names the rule                                     |
| `jq not found`                                   | `brew install jq`                                                                                 |

## 6. Background

This process comes from the
[Learn Harness Engineering](https://github.com/walkinglabs/learn-harness-engineering) course.
Each part of it maps to a lecture:

| Part of this process                              | Lecture                                                                                                                                                                                               |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLAUDE.md` as a short entry point to the docs    | [L04: Why one giant instruction file fails](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-04-why-one-giant-instruction-file-fails/index.md)             |
| `handoff.md` and `features.json` between sessions | [L05: Why long-running tasks lose continuity](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-05-why-long-running-tasks-lose-continuity/index.md)         |
| `scripts/init.sh` (Step 1)                        | [L06: Why initialization needs its own phase](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-06-why-initialization-needs-its-own-phase/index.md)         |
| One feature at a time (Step 4)                    | [L07: Why agents overreach and under-finish](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-07-why-agents-overreach-and-under-finish/index.md)           |
| `features.json` with verify steps and evidence    | [L08: Why feature lists are harness primitives](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-08-why-feature-lists-are-harness-primitives/index.md)     |
| `implemented` vs `pass`, the check in the app     | [L09: Why agents declare victory too early](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-09-why-agents-declare-victory-too-early/index.md)             |
| End-of-session handoff (Step 7)                   | [L12: Why every session must leave a clean state](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-12-why-every-session-must-leave-a-clean-state/index.md) |
| `/goal`, maker and checker (Step 4B)              | [L13: Loop engineering](https://github.com/walkinglabs/learn-harness-engineering/blob/main/docs/en/lectures/lecture-13-loop-engineering/index.md)                                                     |
