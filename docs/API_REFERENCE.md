# C++ Mastery Academy — REST API Reference

Base URL: `/api` (JSON responses, JWT via `HttpOnly` cookie or `Authorization: Bearer <token>`).

## Health & Status
- `GET /api/health` — Returns live DB provider, code runner provider, GCC version, and active AI provider.

## Auth (`/api/auth`)
- `POST /api/auth/register` — Register learner (`email`, `password` ≥ 8, `displayName`, optional `experienceLevel`, `dailyGoal`).
- `POST /api/auth/login` — Authenticate and start revocable session.
- `POST /api/auth/logout` — Revoke current session and clear cookie.
- `GET /api/auth/me` — Get current user profile (auth required).
- `PATCH /api/auth/profile` — Update display name, experience level, daily goal, theme, preferred C++ standard, onboarding flag.
- `POST /api/auth/change-password` — Verify current password and rotate `scrypt` hash.

## Curriculum (`/api/curriculum`)
- `GET /api/curriculum/stages` — All 10 stages with topics, question counts, solved counts, accuracy, and mastery unlock status.
- `GET /api/curriculum/topics/:slug` — Full lesson markdown, syntax examples, dry-run steps, pitfalls, and progressive questions.

## Questions (`/api/questions`)
- `GET /api/questions` — Filterable by `stage`, `topic`, `level` (1–8), `band` (`easy|medium|hard`), `status`, `saved`, `search`, `page`, `limit`.
- `GET /api/questions/:slugOrId` — Full problem details (sample tests only — hidden tests never leaked!), hints, editorial, external refs, related problems.
- `POST /api/questions/:id/save` — Toggle bookmark.
- `POST /api/questions/:id/hint-used` — Record progressive hint level revealed.
- `POST /api/questions/:id/revision` — Queue question into SM-2 spaced repetition.

## Judge & Compiler (`/api/judge`)
- `GET /api/judge/status` — Active runner provider & compiler info.
- `POST /api/judge/run` — Execute C++ code against custom stdin (rate-limited, sandbox-screened).
- `POST /api/judge/submit` — Evaluate against sample + hidden tests, record submission, update XP/streak/mastery/achievements, auto-log mistakes & SM-2 revisions.
- `GET /api/judge/submissions` — History (optional `?questionId=`).

## AI Tutor (`/api/ai`)
- `GET /api/ai/status` — Active tutor engine label.
- `POST /api/ai/assist` — Modes: `understand | logic | pseudocode | hint | debug | explain | optimize | practice`.
- `GET /api/ai/history` — User tutor history.

## Progress & Analytics (`/api/progress`)
- `GET /api/progress/dashboard` — Comprehensive dashboard payload.
- `GET /api/progress/analytics` — Level 1–8 breakdown, stage completion %, verdicts, independent solve rate.

## Coding Notebook (`/api/notebook`)
- `GET /api/notebook/revisions` / `POST /api/notebook/revisions/:id/review`
- `GET /api/notebook/notes` / `POST /api/notebook/notes` / `PATCH /api/notebook/notes/:id` / `DELETE /api/notebook/notes/:id`
- `GET /api/notebook/saved`

## Assessments (`/api/assessments`)
- `GET /api/assessments` — Available topic/stage/mixed/mock assessments.
- `GET /api/assessments/:slug` — Assessment items (correct answers stripped before submission!).
- `POST /api/assessments/:slug/submit` — Grades MCQs + verifies linked coding question solved, produces detailed weakness report, updates topic mastery & unlocks.
- `GET /api/assessments/attempts/history`

## Admin CMS (`/api/admin`, role=`admin` required)
- `GET /api/admin/overview`
- `GET /api/admin/questions` / `POST /api/admin/questions` / `PATCH /api/admin/questions/:id` / `DELETE /api/admin/questions/:id`
- `POST /api/admin/questions/:id/test-cases`
- `POST /api/admin/questions/:id/external-refs`
- `POST /api/admin/questions/import` (CSV or JSON bulk import with Zod validation & duplicate detection)
- `POST /api/admin/solutions/:id/verify` (3-agent + mandatory compile/test verification pipeline)
- `GET /api/admin/verifications`
- `POST /api/admin/topics` / `PATCH /api/admin/topics/:id`
