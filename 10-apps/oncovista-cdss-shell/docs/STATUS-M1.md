\# OncoVista CDSS – Milestone M1 Implementation \& Status



\*\*Date:\*\* 2025-08-19

\*\*Scope:\*\* Frontend app shell, first clinical tool (ECOG), lightweight backend service, wiring + health checks, project layout \& tooling.



---



\## 1) Executive summary



\* \*\*Frontend (Next.js)\*\* scaffolded with Tailwind v4, shadcn/ui, TypeScript, React Query, light/dark theming.

\* \*\*App shell\*\* (sidebar + topbar + content area) in place. Feature flags control module visibility.

\* \*\*Palliative → ECOG\*\* calculator page implemented with copy-to-note and a guided Q\\\&A “wizard”.

\* \*\*Quality-of-life components:\*\* CopySummary, EcogWizard, BackendHealth (polls `/healthz`).

\* \*\*Backend (FastAPI)\*\* service created with `/` and `/healthz`, permissive CORS, `.env.example`, and Dockerfile.

\* \*\*FE↔BE integration:\*\* `NEXT\_PUBLIC\_API\_URL` consumed on the frontend; live health badge in header shows status + last check time.

\* \*\*Repo hygiene:\*\* single top-level git repo, root `.gitignore`, milestone tag `m1-oncovista-shell`.



\*\*What’s next:\*\* core backend endpoints, real data sources (Supabase), additional clinical modules, CI/CD, tests, security \& audit, Docker Compose.



---



\## 2) Repository layout (monorepo)



```

01\_mega\_pearls\_of\_wisdom/

├─ 10-apps/

│  └─ oncovista-cdss-shell/         # Next.js frontend

│     ├─ public/

│     └─ src/

│        ├─ app/                    # app router pages

│        │  ├─ page.tsx             # dashboard cards

│        │  └─ palliative/page.tsx  # ECOG calculator UI

│        ├─ components/

│        │  ├─ common/

│        │  │  ├─ CopySummary.tsx

│        │  │  └─ BackendHealth.tsx

│        │  └─ palliative/

│        │     └─ EcogWizard.tsx

│        │  └─ layout/

│        │     ├─ AppShell.tsx

│        │     ├─ Sidebar.tsx

│        │     └─ Topbar.tsx

│        ├─ lib/

│        │  ├─ env.ts

│        │  └─ supabaseClient.ts

│        └─ providers/

│           ├─ QueryProvider.tsx

│           └─ ThemeProvider.tsx

├─ 20-backend/

│  └─ fastapi-service/

│     ├─ app/

│     │  ├─ \_\_init\_\_.py

│     │  └─ main.py                 # /, /healthz

│     ├─ .env.example

│     ├─ requirements.txt

│     └─ Dockerfile

├─ .gitignore

└─ README.md (progress board notes)

```



---



\## 3) Frontend: OncoVista CDSS shell



\### 3.1 Tech stack \& libraries



\* \*\*Next.js 15 (App Router)\*\*, \*\*TypeScript\*\*

\* \*\*Tailwind CSS v4\*\* (+ `tailwindcss-animate`)

\* \*\*shadcn/ui\*\* components (button, card, input, textarea, label, select, badge, separator, skeleton, navigation-menu)

\* \*\*@tanstack/react-query\*\* for fetching \& caching

\* \*\*next-themes\*\* for light/dark

\* \*\*lucide-react\*\* for icons

\* Utilities: `clsx`, `tailwind-merge`, `prettier` (+ tailwind plugin)



\### 3.2 Providers \& configuration



\* `src/providers/QueryProvider.tsx` — global `QueryClientProvider`.

\* `src/providers/ThemeProvider.tsx` — dark/light system theme.

\* `src/lib/env.ts` — reads:



&nbsp; \* `NEXT\_PUBLIC\_SUPABASE\_URL`, `NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY`

&nbsp; \* Feature flags:

&nbsp;   `NEXT\_PUBLIC\_FEATURE\_PALLIATIVE`, `INPATIENT`, `CDU`, `SCREENING`, `TREATMENT` (all `1`/`0`)

&nbsp; \* `NEXT\_PUBLIC\_API\_URL` (points to FastAPI)

\* `src/lib/supabaseClient.ts` — safe no-op client until keys are set.



\### 3.3 Layout \& navigation



\* `AppShell` (grid layout): left \*\*Sidebar\*\*, right content column with \*\*Topbar\*\* and `<main>`.

\* `Sidebar` links: Home, Palliative, Inpatient, CDU, Screening, Treatment. Visibility controlled by env flags.

\* `Topbar` shows app title, theme toggle, and \*\*BackendHealth\*\* status badge (polls every 15s). Badge includes “checked Xs ago”.



\### 3.4 Tailwind \& theming



\* `src/app/globals.css` defines shadcn \*\*Zinc\*\* design tokens for light/dark.

\* Added `@plugin "tailwindcss-animate";` to support shadcn animations.



\### 3.5 Pages \& components (clinical)



\* \*\*Home\*\* (`src/app/page.tsx`): grid of shadcn `Card`s for the five modules.

\* \*\*Palliative → ECOG\*\* (`src/app/palliative/page.tsx`):



&nbsp; \* Select ECOG 0–5; shows title, definition, hint.

&nbsp; \* \*\*CopySummary\*\* button copies a concise note (title + definition).

&nbsp; \* \*\*EcogWizard\*\* provides a structured, printable note with context/date.

\* Components:



&nbsp; \* `CopySummary.tsx` — 1-click copy with transient “Copied” feedback.

&nbsp; \* `EcogWizard.tsx` — light form; produces a text block and \*\*Copy/Print\*\* actions.



\### 3.6 Backend health badge



\* `BackendHealth.tsx` uses React Query to `GET {env.apiUrl}/healthz` (`cache: "no-store"`), shows:



&nbsp; \* \*\*OK\*\* (default badge) when JSON `{status:"ok"}`

&nbsp; \* \*\*Down\*\* (destructive badge) on error/non-ok

&nbsp; \* Small \*\*“· checked Ns ago”\*\* timestamp beside the badge so users see periodic polling.



\### 3.7 Environment \& running locally



Create `10-apps/oncovista-cdss-shell/.env.local`:



```

NEXT\_PUBLIC\_FEATURE\_PALLIATIVE=1

NEXT\_PUBLIC\_FEATURE\_INPATIENT=1

NEXT\_PUBLIC\_FEATURE\_CDU=1

NEXT\_PUBLIC\_FEATURE\_SCREENING=1

NEXT\_PUBLIC\_FEATURE\_TREATMENT=1



\# Backend integration

NEXT\_PUBLIC\_API\_URL=http://127.0.0.1:8000



\# Placeholder (not used until we add Supabase)

NEXT\_PUBLIC\_SUPABASE\_URL=

NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY=

```



\*\*Commands\*\*



```powershell

cd 10-apps/oncovista-cdss-shell

npm install

npm run dev

\# open http://localhost:3000

```



\*\*What you should see\*\*



\* Sidebar on the left; \*\*OncoVista CDSS\*\* header at top of content area.

\* Grid of module cards.

\* Health badge at bottom-right of header region: “Backend OK · checked Ns ago”.

\* `/palliative` page with ECOG dropdown, definition card, \*\*Copy summary\*\*, and \*\*ECOG note\*\* wizard below.



\### 3.8 Known gotchas \& fixes



\* \*\*Module not found: `next-themes`\*\* → `npm i next-themes`.

\* \*\*Unknown utility `border-border`\*\* (Tailwind v4 token application) → ensure `tailwindcss-animate` and our `globals.css` tokens are present, then restart dev server; clear `.next` if needed.

\* \*\*Env changes\*\* require a dev server restart to reflect on the client.

\* \*\*Duplicate lines in `.env.local`\*\* — keep a single `NEXT\_PUBLIC\_API\_URL=` entry.



---



\## 4) Backend: FastAPI service



\### 4.1 Stack



\* FastAPI + Starlette, Uvicorn (with reload/watchfiles), `pydantic-settings`, `python-dotenv`.



\### 4.2 Files



\* `app/main.py`:



&nbsp; \* Settings via `.env` (title, version, CORS list).

&nbsp; \* CORS middleware (defaults to `\*` if not set).

&nbsp; \* `GET /healthz` → `{"status":"ok"}`

&nbsp; \* `GET /` → `{"name": "...", "version": "..."}`

\* `.env.example`:



&nbsp; ```

&nbsp; API\_TITLE=OncoVista FastAPI

&nbsp; API\_VERSION=0.1.0

&nbsp; CORS\_ORIGINS=http://localhost:3000

&nbsp; SUPABASE\_URL=

&nbsp; SUPABASE\_KEY=

&nbsp; ```

\* `requirements.txt`, `Dockerfile` (python:3.11-slim, exposes `8000`).



\### 4.3 Run locally



```powershell

cd 20-backend/fastapi-service



\# (Windows one-time) allow running activate script in this shell

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass



python -m venv .venv

.\\.venv\\Scripts\\Activate.ps1



python -m pip install -U pip

pip install -r requirements.txt



Copy-Item .env.example .env -Force



\# start dev server with reload

uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

```



\*\*Verify\*\*



```powershell

curl http://127.0.0.1:8000/healthz      # -> {"status":"ok"}

```



Make sure `NEXT\_PUBLIC\_API\_URL=http://127.0.0.1:8000` is set on the frontend.



---



\## 5) Frontend ↔ Backend integration



\* The \*\*health badge\*\* calls `GET {NEXT\_PUBLIC\_API\_URL}/healthz`.

\* \*\*React Query\*\* polls every 15s; the timestamp (“checked Ns ago”) shows the last refresh.

\* \*\*CORS\*\* in the backend allows `http://localhost:3000` by default (or `\*` if unset). For production you’ll restrict this list.

\* No authentication yet (planned in next milestone).



---



\## 6) Git \& workflow



\* Single top-level repo. The nested Git history inside the app folder was removed.

\* Root `.gitignore` covers Node/Next, Python venvs, editors, and `.env\*` (except examples).

\* \*\*Tags/branches\*\*



&nbsp; \* `m1-oncovista-shell` — created for this milestone.

&nbsp; \* Active branch observed: `m2-core-backend` (prepping for next milestone).

\* Progress board helper script (`track.ps1`) updates root `README.md` with ✅ / 🚧 for sub-folders.



---



\## 7) What’s done (M1)



\* ✅ Next.js app scaffold (TS, ESLint, Tailwind v4).

\* ✅ shadcn/ui installed + base tokens wired in `globals.css`.

\* ✅ Providers (Theme, React Query).

\* ✅ Layout components: `Sidebar`, `Topbar`, `AppShell`.

\* ✅ Home page with module cards.

\* ✅ Palliative → ECOG page (selector, definitions, hint).

\* ✅ `CopySummary` (copy concise ECOG text).

\* ✅ `EcogWizard` (structured note; copy/print).

\* ✅ `BackendHealth` badge w/ last-checked timestamp.

\* ✅ FastAPI service skeleton with `/` and `/healthz`.

\* ✅ Env wiring: `NEXT\_PUBLIC\_API\_URL`, feature flags.

\* ✅ Repo clean-up \& milestone tag.



---



\## 8) What’s remaining / next milestones



\### M2 – Core backend \& data plumb-in



\* REST endpoints to support clinical tools (starting with palliative):



&nbsp; \* e.g., `/api/palliative/ecog/interpret` (if we want server-side canonicalization),

&nbsp; \* `/api/notes` to persist generated notes (optional; requires auth/db).

\* Supabase integration (or Postgres):



&nbsp; \* env keys, typed client, secure storage (RLS if using Supabase).

\* Logging/observability:



&nbsp; \* request logging, error handling, correlation IDs.

\* Docker Compose:



&nbsp; \* `frontend` + `backend` (and `db` if used).



\### M3 – Features \& modules



\* Additional modules: \*\*Inpatient\*\*, \*\*CDU\*\*, \*\*Screening\*\*, \*\*Treatment\*\* pages (initial shells now, add tools next).

\* More calculators/flows (e.g., symptom scores, risk scores).

\* Shareable note templates and export options (PDF).



\### M4 – Security, auth, and compliance



\* Authentication (Supabase Auth or OAuth provider).

\* Role-based access, audit logs, PHI handling, retention policy.

\* CORS hardening, HTTPS, secrets management.



\### M5 – Quality \& delivery



\* Testing:



&nbsp; \* Unit (Vitest/Jest), component tests, e2e (Playwright).

\* CI/CD:



&nbsp; \* GitHub Actions for lint/test/build, Docker build, deploy to staging.

\* Performance:



&nbsp; \* Query caching windows, SSR/ISR strategy, image optimization.

\* Accessibility:



&nbsp; \* Keyboard navigation, ARIA roles, color contrast checks.



---



\## 9) Troubleshooting notes (captured during setup)



\* \*\*Red “module not found: `next-themes`”\*\* → `npm i next-themes` and restart dev.

\* \*\*`tailwindcss-animate` missing\*\* caused compile error → `npm i tailwindcss-animate`, clear `.next`, restart.

\* \*\*Hot update 404\*\* during early edits is harmless; full reload resolves after the missing deps were installed.

\* \*\*PowerShell cannot run venv activate\*\* → run:



&nbsp; ```

&nbsp; Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

&nbsp; ```

\* \*\*Health badge seems to “disappear”\*\* — it switches between “loading/OK/Down” states while React Query refetches; the timestamp clarifies it. If you want it always visible, we can render a persistent container with state text inside (future tweak).



---



\## 10) Command cheat sheet



\*\*Frontend\*\*



```powershell

cd 10-apps/oncovista-cdss-shell

npm i

npm run dev

```



\*\*Backend\*\*



```powershell

cd 20-backend/fastapi-service

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

python -m venv .venv

.\\.venv\\Scripts\\Activate.ps1

pip install -r requirements.txt

Copy-Item .env.example .env -Force

uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

```



\*\*Git (milestone tagging)\*\*



```powershell

git add .

git commit -m "chore(m1): OncoVista CDSS shell + ECOG calculator v1"

git tag -a m1-oncovista-shell -m "Milestone M1: App shell + ECOG calculator v1"

```



---



\## 11) Open questions / decisions to make



\* \*\*Auth\*\*: Supabase Auth vs. provider (e.g., Azure AD/Entra, Google, etc.)?

\* \*\*Data store\*\*: Supabase/Postgres now, or mock in M2 and add later?

\* \*\*Clinical content source\*\*: static, or CMS/knowledge base? (RAG service was sketched in repo layout.)

\* \*\*Deployment target\*\*: Vercel + Fly/Render for API vs. single Docker host/Kubernetes.



---



