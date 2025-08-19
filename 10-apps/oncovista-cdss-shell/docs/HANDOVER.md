Mega Sacred Project — Boilerplate Collection (Handover)

This document summarizes our setup so a fresh assistant (or teammate) can continue smoothly.

0. Vision (why)

Build a curated set of production-ready boilerplates we can reuse across projects:

Web app shells (Next.js + Tailwind + shadcn/ui)

Backend services (FastAPI)

Data pipelines & RAG

Automation & dev tooling

CI/CD & Docker Compose

Clinical templates & schemas

Everything lives in one monorepo with clear folders, docs, and tasks.

1. Current repo layout
   01*mega_pearls_of_wisdom/
   ├─ .husky/ # husky scaffolding dir
   ├─ .githooks/ # our PowerShell pre-commit wrapper
   │ └─ pre-commit.ps1
   ├─ .vscode/
   │ ├─ settings.json
   │ └─ extensions.json
   ├─ 00-meta/
   │ └─ MANIFEST.yml # list of boilerplates we track
   ├─ 10-apps/
   │ └─ oncovista-cdss-shell/ # Next.js app (TS + Tailwind v4 + shadcn/ui)
   │ ├─ .env.local # feature flags + API URL (no secrets)
   │ ├─ src/
   │ │ ├─ app/
   │ │ │ ├─ layout.tsx # wraps providers + AppShell
   │ │ │ ├─ page.tsx # home page (cards)
   │ │ │ └─ palliative/page.tsx # ECOG calculator page (+ CopySummary)
   │ │ ├─ components/
   │ │ │ ├─ common/CopySummary.tsx
   │ │ │ ├─ common/BackendHealth.tsx
   │ │ │ ├─ layout/AppShell.tsx
   │ │ │ ├─ layout/Sidebar.tsx
   │ │ │ └─ layout/Topbar.tsx
   │ │ ├─ lib/env.ts
   │ │ ├─ lib/supabaseClient.ts
   │ │ └─ providers/{QueryProvider,ThemeProvider}.tsx
   │ └─ docs/
   │ ├─ STATUS-M2.md # status/progress notes
   │ └─ forfastAPI.md # how frontend talks to backend
   ├─ 20-backend/
   │ └─ fastapi-service/
   │ ├─ app/
   │ │ ├─ main.py # FastAPI app, CORS, / and /healthz
   │ │ └─ **init**.py
   │ ├─ .env.example # API_TITLE, CORS, SUPABASE*\*
   │ ├─ requirements.txt # fastapi, uvicorn[standard], pydantic-settings, python-dotenv
   │ └─ Dockerfile
   ├─ 60-devops/
   │ └─ ci-cd-actions/ # (placeholder for future workflows)
   ├─ 80-templates/
   │ ├─ consult-note-generator/ # placeholder
   │ └─ sql-schemas/ # placeholder
   ├─ make.ps1 # one-liner tasks for web/api/docker
   ├─ lint-staged.config.mjs # lint-staged config
   ├─ .prettierignore
   ├─ .gitignore
   ├─ package.json # root dev tooling (husky, lint-staged, prettier)
   └─ package-lock.json # (root)

We removed the nested git repo inside 10-apps/oncovista-cdss-shell so the root repo tracks everything.

2. Tooling & versions (as seen)

Node: v20.12.2

npm: 10.x

Git: 2.49.0

Python: 3.13.5 (Windows)

Next.js app: 15.4.7 (TS + App Router + Tailwind v4)

shadcn/ui: Zinc theme, base components installed

Core libs: @tanstack/react-query, zod, clsx, lucide-react, @supabase/supabase-js, next-themes, tailwindcss-animate

Formatting/hooks: prettier, husky, lint-staged@15

3. What’s working now
   Frontend (OncoVista CDSS shell)

App shell with Topbar + Sidebar + content area (AppShell.tsx)

Theme toggle (light/dark) using next-themes

Home page shows module cards (Palliative, Inpatient, CDU, Screening, Treatment)

Feature flags in .env.local:

NEXT_PUBLIC_FEATURE_PALLIATIVE=1
NEXT_PUBLIC_FEATURE_INPATIENT=1
NEXT_PUBLIC_FEATURE_CDU=1
NEXT_PUBLIC_FEATURE_SCREENING=1
NEXT_PUBLIC_FEATURE_TREATMENT=1
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000

Palliative → ECOG calculator page with definitions/hints, a CopySummary button, and a simple EcogWizard (Q&A selector)

Backend health badge that pings FastAPI /healthz via React Query and shows “Backend: OK/Down” (with “checked Xs ago” timestamp)

Backend (FastAPI service)

FastAPI app with CORS for the web origin(s)

Endpoints:

GET / → { name, version }

GET /healthz → { status: "ok" }

requirements.txt and Dockerfile provided

Verified locally with uvicorn app.main:app --reload and curl

Dev UX

make.ps1 tasks (PowerShell):

.\make.ps1 help

.\make.ps1 dev:web → Next.js dev

.\make.ps1 dev:api → uvicorn reload

.\make.ps1 lint:web → ESLint

.\make.ps1 typecheck → tsc --noEmit

.\make.ps1 build:web → Next build (uses NEXT_PUBLIC_API_URL)

(docker compose tasks are placeholders for later)

Pre-commit hooks (husky + lint-staged + PS script):

runs Prettier on staged files

runs next lint and tsc --noEmit

optionally runs API tests if pytest and tests/ exist

4. Key fixes we already made (Windows-friendly)

Tailwind v4 utilities: added the CSS variables/@layer base block in src/app/globals.css so shadcn tokens (bg-background, text-foreground, etc.) work.

Installed missing packages: next-themes, tailwindcss-animate.

Type error: replaced any in src/lib/supabaseClient.ts with SupabaseClient | null and initialize only when keys exist.

Husky/lint-staged on Windows:

Use lint-staged.config.mjs (removed .lintstagedrc.json that caused resolution errors).

.husky/pre-commit runs npx lint-staged then PowerShell script.

.githooks/pre-commit.ps1 avoids Bash heredocs and checks for pytest with pip show.

Execution policy: When PowerShell blocks scripts, run once in the same terminal:

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

5. How to run everything locally (quick start)

Backend

cd 20-backend/fastapi-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload

# test

curl http://127.0.0.1:8000/healthz # {"status":"ok"}

Frontend

cd 10-apps/oncovista-cdss-shell

# ensure .env.local exists with NEXT_PUBLIC_API_URL

npm install
npm run dev

# open http://localhost:3000

Task runner

Set-Location `<repo-root>`

# if scripts are blocked in this terminal

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

.\make.ps1 help
.\make.ps1 dev:api
.\make.ps1 dev:web

Pre-commit (auto)

Happens on git commit. If you want to test:

git add -A
git commit -m "test: hook run"

6. Feature flags (how the menu is controlled)

Flags live in 10-apps/oncovista-cdss-shell/.env.local and are read in src/lib/env.ts.

Sidebar items check env.features.`<flag>` to hide/show modules.

7. Where key app pieces live

Providers

src/providers/QueryProvider.tsx (React Query client)

src/providers/ThemeProvider.tsx (next-themes)

Shell

src/components/layout/AppShell.tsx

src/components/layout/Topbar.tsx (theme toggle + health badge)

src/components/layout/Sidebar.tsx (feature flags → menu items)

Common

src/components/common/CopySummary.tsx

src/components/common/BackendHealth.tsx

Pages

src/app/page.tsx (cards)

src/app/palliative/page.tsx (ECOG)

8. Known warnings & notes

You may see a “multiple lockfiles” warning when running next lint because there’s a root package-lock.json. The app also has its own. We’re currently using the root lockfile for dev tooling, and the app’s lockfile for the Next.js app. If you want a single source of truth, remove the root lockfile and keep only the app lockfile—but then move husky/lint-staged/prettier devDeps into the app package. (We kept both for now; it’s only a warning.)

Husky v10 deprecates sourcing \_/husky.sh. Our current pre-commit is already minimal and doesn’t rely on it.

If powershell calls in .husky/pre-commit fail on another machine, check policy:

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

9. What’s left / Next milestones (no action yet, just context)

M2 — Core backend ↔ frontend glue

Add a simple real endpoint (e.g., /api/ecog/normalize) and fetch from front-end page

Set up CORS origins to match your dev host(s) exactly (avoid \* in non-dev)

Add a tests/ folder in fastapi-service + pytest to enable hook API tests

DevOps

Wire Docker Compose: Next.js + FastAPI (and Supabase later)

Add GitHub Actions for lint/typecheck/test on PRs

App

Add routes for Inpatient/CDU/Screening/Treatment (stubs OK)

Expand Palliative calculators (ECOG already there)

Docs

Turn this handover into docs/HANDOVER.md

Keep docs/STATUS-M2.md to log progress/decisions

10. One-liner for a new assistant (paste this at the top of a new chat)

Context: We’re in a monorepo called 01_mega_pearls_of_wisdom.
Frontend: 10-apps/oncovista-cdss-shell (Next.js 15, TS, Tailwind v4, shadcn/ui, React Query).
Backend: 20-backend/fastapi-service (FastAPI, uvicorn).
Feature flags and API URL are in 10-apps/oncovista-cdss-shell/.env.local.
We have a working ECOG calculator, Backend health badge, and a make.ps1 task runner.
Husky + lint-staged + Prettier pre-commit hooks are configured at the root and Windows-friendly.
Please read docs/HANDOVER.md (pasted in this chat) and then help me continue with M2: add a simple real API endpoint and wire the front-end call, set exact CORS origins, add pytest skeleton, and propose a minimal docker-compose for web+api.

Context: monorepo “01_mega_pearls_of_wisdom”.
Frontend: 10-apps/oncovista-cdss-shell (Next.js 15, TS, Tailwind v4, shadcn/ui, React Query).
Backend: 20-backend/fastapi-service (FastAPI, uvicorn).
Feature flags & API URL in 10-apps/oncovista-cdss-shell/.env.local.
Working: ECOG calculator, Backend health badge, make.ps1 runner, Husky+lint-staged Prettier hooks (Windows-friendly).
Please read docs/HANDOVER.md (pasted next) and help continue M2: add a real API endpoint + FE call, set exact CORS origins, add pytest skeleton, and propose minimal docker-compose for web+api.
