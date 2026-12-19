# C++ Mastery Academy

> **From Absolute Beginner to Advanced Problem Solver.**  
> `LEARN → UNDERSTAND → PRACTISE → DEBUG → IMPROVE → MASTER`

A complete, AI-powered, full-stack C++ learning, coding practice, assessment, and mastery-tracking platform built with **React + TypeScript + Vite + Tailwind + Monaco Editor + Recharts** on the frontend, **Node.js + Express + TypeScript** on the backend, and a **dual database adapter** supporting **zero-config local SQLite (`node:sqlite`)** and **production PostgreSQL / Supabase (with RLS)**.

---

## Key Features

1. **10-Stage Structured Curriculum (25 Deep Topics)** — Fundamentals, Conditionals, Loops & Patterns, Digits & Number Theory, Functions & Recursion, 1D/2D Arrays & Strings, Pointers & Smart Pointers, OOP & Polymorphism, STL, Data Structures & Algorithms, and Advanced Competitive Problem Solving.
2. **105 Original Compiler-Verified C++ Problems (Levels 1–8)** — Every question includes problem statement, constraints, sample + hidden/boundary tests, 4-stage progressive hints, brute-force/improved/optimal editorial with dry run & pseudocode, and reference C++ solution verified by real `g++` compilation and execution!
3. **Copyright-Safe External Platform Mapping** — 57 metadata-only references linking concepts to Striver A2Z DSA, LeetCode, HackerRank, CodeChef, Codeforces, GeeksforGeeks, CSES, and AtCoder (no scraped statements or solutions, full attribution & non-affiliation notice).
4. **Integrated Split-Screen Monaco C++ IDE** — Resizable panes, syntax highlighting, C++14/17/20 selector, light/dark themes, custom input, Run/Submit, friendly GCC error diagnostics, submission history, bookmarks, and hidden-editorial spoiler guard.
5. **AI Personal Coding Tutor (8 Modes)** — *Understand, Logic Building, Pseudocode, Progressive Hints 1–4, Debug My Code, Code Explanation, Optimisation, Related Practice* — works with Gemini Free Tier, OpenAI-compatible APIs (Groq/OpenRouter/OpenAI), Ollama local LLMs, OR the built-in **Guided Tutor Engine (Local Mode)** with zero API key.
6. **Multi-Stage Solution Verification Pipeline** — Agent 1 (Generator/Check), Agent 2 (Independent Auditor), Agent 3 (Test Engineer) backed by **mandatory real C++ compilation and test-suite execution**. A solution is only marked `verified` when real compile + full tests pass.
7. **Mastery-Based Adaptive Progression & Assessments** — Topics unlock only when minimum practice is completed and ≥ 80% accuracy/assessment score is achieved. Includes Topic, Stage, Mixed, and Mock Placement assessments.
8. **My Coding Notebook (SM-2 Spaced Repetition)** — Automatically logs mistakes from failed submissions and schedules spaced repetition reviews alongside personal notes, syntax cheat sheets, and bookmarked problems.
9. **Admin Panel & Bulk CMS** — Manage curriculum topics, questions, test cases, external links, CSV/JSON bulk import with duplicate detection, and live solution verification.
10. **Security-First Design** — `scrypt` password hashing with timing-safe verification, revocable HTTP-only JWT sessions, RBAC, Zod validation, Helmet, CORS, rate limiting, strict hidden-test non-leakage, and production sandbox enforcement (refuses local host execution in `NODE_ENV=production` without Judge0/Piston).

---

## Quick Start (Local — Zero External Setup Required)

```bash
cd cpp-mastery-academy
npm.cmd install        # or npm install on macOS/Linux/Git Bash
npm.cmd run db:seed    # creates ./data/cpp_mastery.db & seeds all 10 stages + 105 problems
npm.cmd run dev        # starts API (:4000) and Vite UI (:5173)
```

Open **http://localhost:5173**!  
On Windows, you can also double-click **`start.bat`**.

### Default Local Accounts
- **Demo Student:** `learner@cppmastery.local` / `Learner!2026`
- **Admin CMS:** `admin@cppmastery.local` / `AdminMastery!2026`

*(Override via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env` before deploying!)*

---

## Verification & Quality Scripts

```bash
npm.cmd run typecheck         # Full client + server TypeScript check
npm.cmd run build             # Production Vite client + tsc server build
npm.cmd test                  # Full integration, compiler, RBAC, AI, assessment & security suite
npm.cmd run verify:solutions  # Compiles & runs ALL 105 reference C++ solutions against all test cases!
```

---

## Documentation

- [`docs/COST_AND_SETUP.md`](docs/COST_AND_SETUP.md) — Free-tier breakdown, Supabase, Judge0 CE, Gemini/Groq/Ollama setup.
- [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md) — Complete REST API documentation.
- [`database/supabase/schema.sql`](database/supabase/schema.sql) — Production PostgreSQL / Supabase schema with RLS, indexes, and triggers.
- [`database/backups/BACKUP_RECOVERY.md`](database/backups/BACKUP_RECOVERY.md) — Backup and disaster recovery runbook.

---

## Copyright & Non-Affiliation Notice

All problem statements, editorials, hints, and reference C++ solutions in C++ Mastery Academy are **100% original**. External platform entries (Striver's A2Z DSA Sheet, LeetCode, HackerRank, CodeChef, Codeforces, GeeksforGeeks, CSES, AtCoder) contain strictly metadata and official URLs for further practice. C++ Mastery Academy is independent and not affiliated with any external platform.
