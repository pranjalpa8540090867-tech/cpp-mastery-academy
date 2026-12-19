# Cost Breakdown & External Service Setup Guide

C++ Mastery Academy is engineered to run at **$0/month** during development and early launch using free tiers and open-source tools, with clean zero-rewrite upgrade paths when traffic grows.

---

## 1. Free-Tier vs Paid Dependency Matrix

| Component | Zero-Cost Setup | Free Tier Limits | Paid Upgrade (Optional) |
|---|---|---|---|
| **Local Dev DB** | Node.js `node:sqlite` (`./data/cpp_mastery.db`) | Single local machine | None needed |
| **Cloud DB** | **Supabase Free** (PostgreSQL + RLS) | 500 MB DB, 50k MAUs, pauses after 7 days idle | Supabase Pro ($25/mo) |
| **App Hosting** | **Render Free Web Service** / **Koyeb** / **Vercel** | Spins down after 15 min idle, 512 MB RAM | Render Starter ($7/mo) |
| **C++ Sandbox** | **Self-hosted Judge0 CE** (Docker) OR **RapidAPI Judge0 CE Free** | RapidAPI free: ~50 submissions/day | RapidAPI Judge0 Basic/Pro ($10–$30/mo) or dedicated VPS ($4–$6/mo) |
| **AI Tutor** | **Built-in Local Guided Engine** ($0, unlimited) OR **Google Gemini Free Tier** / **Groq Free** / **Ollama (local)** | RPM/RPD rate caps on hosted free tiers | Gemini Pay-as-you-go / GPT-4o-mini (~$0.15–$0.60 per 1M tokens) |
| **Editor & Charts** | Monaco Editor, Recharts, Lucide, Tailwind CSS | 100% Open Source (MIT) | None needed |

---

## 2. Connecting Supabase (PostgreSQL + RLS)

1. Create a free project at https://supabase.com.
2. Open **SQL Editor** → paste the contents of `database/supabase/schema.sql` → click **Run**.
3. Copy your PostgreSQL **Connection String** (Settings → Database → URI, Transaction Pooler recommended).
4. Set in your backend `.env`:
   ```env
   DB_PROVIDER=postgres
   DATABASE_URL=postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres
   ```
5. Seed the 10-stage curriculum, 105 problems, assessments, and external refs:
   ```bash
   npm run db:seed
   ```
6. Backups & disaster recovery commands live in `database/backups/BACKUP_RECOVERY.md`.

---

## 3. Connecting Judge0 CE (Mandatory for Production!)

> [!WARNING]
> Untrusted user-submitted C++ code **must NEVER** execute directly on the web application server in multi-user production. When `NODE_ENV=production`, the backend automatically refuses local host `g++` execution unless Judge0 CE or Piston is configured.

### Option A: Self-Hosted Judge0 CE (Best Cost & Control)
Run official Judge0 CE Docker containers on an isolated Linux VM (e.g., Oracle Cloud Always Free ARM or a $5/mo Hetzner/DigitalOcean VM), then configure:
```env
CODE_RUNNER_PROVIDER=judge0
JUDGE0_URL=https://judge0.your-domain.internal
JUDGE0_CPP17_LANG_ID=54
JUDGE0_CPP20_LANG_ID=105
```

### Option B: RapidAPI Judge0 CE (Fastest Setup)
1. Subscribe to **Judge0 CE** (Free Basic plan) on RapidAPI.
2. Configure:
   ```env
   CODE_RUNNER_PROVIDER=judge0
   JUDGE0_URL=https://judge0-ce.p.rapidapi.com
   JUDGE0_API_KEY=your_rapidapi_key
   JUDGE0_API_HOST=judge0-ce.p.rapidapi.com
   ```

### Option C: Self-Hosted Piston
```env
CODE_RUNNER_PROVIDER=piston
PISTON_URL=https://piston.your-domain.internal/api/v2
```

---

## 4. Connecting AI Tutor & Verification Agents

All API keys remain strictly on the **server** (never use `VITE_` prefixes!).

- **Google Gemini Free Tier** (Google AI Studio):
  ```env
  AI_PROVIDER=gemini
  GEMINI_API_KEY=your_gemini_key
  GEMINI_MODEL=gemini-2.5-flash
  ```
- **Groq / OpenRouter / OpenAI** (OpenAI-compatible):
  ```env
  AI_PROVIDER=openai
  OPENAI_API_KEY=your_key
  OPENAI_BASE_URL=https://api.groq.com/openai/v1
  OPENAI_MODEL=llama-3.3-70b-versatile
  ```
- **Ollama (100% Free Local LLM)**:
  ```env
  AI_PROVIDER=ollama
  OLLAMA_URL=http://localhost:11434
  OLLAMA_MODEL=qwen2.5-coder:7b
  ```
- **No Key Configured**: Automatically uses the honest **Guided Tutor Engine (Local Mode)** — delivering real GCC error diagnostics, static edge-case/overflow/bug checks, line-by-line code explanation, progressive hints, and complexity tips.
