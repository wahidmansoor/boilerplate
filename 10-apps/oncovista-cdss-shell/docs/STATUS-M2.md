# Milestone M2 — Core Backend & Frontend Integration

**Goal**
Turn the shell into a working CDSS slice by adding a minimal FastAPI backend, stable API contracts, and wiring the Next.js UI to call it. Ship one end-to-end flow (Palliative → ECOG) with a proper API, tests, and dev tooling.

---

## TL;DR (Scope & Deliverables)

**Deliverables**

- FastAPI app with versioned routes under `/api/v1`
- Endpoint: `POST /api/v1/palliative/ecog/summary` (stateless) → returns a concise, copy-ready summary string
- CORS configured for the Next.js origin
- Structured logging & error model
- Frontend calls the endpoint (React Query), replaces local string builder with server response
- Health badge already present: add “last checked” text (done)
- Local DX: `docker-compose up` runs frontend + backend together
- CI: build + test on PR, lint checks
- Docs: updated runbook & API examples

**Non-goals (M2)**

- Auth (will come in M3)
- Persistent storage (patients/notes) — optional spike noted below
- Multi-module calculators (we keep scope to ECOG)

---

## Current State (from M1)

- ✅ Next.js 15 app shell (Tailwind v4 + shadcn/ui + TS + React Query + theme)
- ✅ Palliative ECOG calculator (UI + CopySummary + Q&A wizard)
- ✅ Feature flags via `.env.local`
- ✅ FastAPI service skeleton running at `http://127.0.0.1:8000` with `/healthz`
- ✅ Frontend health badge + “checked Ns ago”
- ✅ Repo structure normalized, milestone tag `m1-oncovista-shell`

---

## Architecture (M2)

Next.js (app/) FastAPI (app/)
├─ /palliative (ECOG UI) ---> ├─ /api/v1/palliative/ecog/summary (POST)
├─ QueryProvider ├─ /healthz (GET)
└─ BackendHealth (badge) └─ routers/, schemas/, core/settings.py

bash
Copy code

**Data contract**
`POST /api/v1/palliative/ecog/summary`

Request

````json
{
  "score": 3,
  "clinician": "string (optional)",
  "context": "Palliative consultation (ECOG scale)",
  "include_disclaimer": true
}
Response

json
Copy code
{
  "summary": "Score: 3 — ECOG 3 — Limited self-care. Definition: Capable of only limited selfcare; confined to bed or chair >50% of waking hours. Context: ... Disclaimer: ..."
}
Error model (consistent)

json
Copy code
{ "error": { "code": "bad_request", "message": "Human readable" } }
Work Plan & Checklists
A) Backend (FastAPI)
Structure

bash
Copy code
20-backend/fastapi-service/app/
  core/settings.py       # Pydantic settings
  core/logging.py        # structured logging config
  api/__init__.py
  api/v1/__init__.py
  api/v1/palliative.py   # ECOG endpoint
  schemas/palliative.py  # request/response models
  main.py
Tasks

 Create core/settings.py with BaseSettings (title, version, CORS, etc.)

 Add core/logging.py (uvicorn + app logger to JSON or key-value)

 Create api/v1/palliative.py router with POST /palliative/ecog/summary

 Add schemas/palliative.py with Pydantic models

 Mount router at /api/v1 in main.py

 Add global exception handlers → return { error: { code, message } }

 Unit tests with pytest for the router (valid / invalid payloads)

 Update .env.example (CORS, TITLE, VERSION)

Nice-to-have (optional spike)

 Introduce persistence scaffold (Postgres/Supabase) and save generated notes

 Add /api/v1/notes (POST/GET) if storage is enabled by env flag

B) Frontend Integration (Next.js)
Tasks

 Create src/lib/api.ts with a thin fetchJson helper (includes env.apiUrl)

 Define a zod schema for backend response and parse it

 In src/app/palliative/page.tsx, replace local summary builder with a call:

Use useMutation to POST /api/v1/palliative/ecog/summary

On success, show returned summary and enable Copy/Print

On error, show shadcn Badge/Alert with message

 Add loading state on the “Generate summary” button (if you keep both modes)

 Ensure the health badge refetch interval is acceptable (currently 15s)

C) Local DX & Tooling
 Add docker-compose.yml to run both services:

frontend: npm run dev, port 3000

backend: uvicorn app.main:app --reload, port 8000

set NEXT_PUBLIC_API_URL=http://backend:8000

CORS to allow http://frontend:3000

 One-liner: docker compose up for dev

 Update root README.md with dev instructions & env matrix

D) CI / Quality Gates
 GitHub Actions: Python job (install, lint, test) + Node job (install, typecheck)

 FastAPI tests with pytest; coverage threshold (e.g., 70%)

 ESLint/TypeScript check for the app

 (Optional) Build & push Docker images on main tags

E) Observability & Ops
 Structured logs (request id, path, status, duration)

 Consistent error payloads + 4xx/5xx mapping

 Rate limit (basic, if exposed publicly later)

 /healthz already in place — add /api/v1/healthz mirror (optional)

API Stubs (Backend)
schemas/palliative.py

py
Copy code
from pydantic import BaseModel, Field

class EcogSummaryRequest(BaseModel):
    score: int = Field(ge=0, le=5)
    clinician: str | None = None
    context: str = "Palliative consultation (ECOG scale)"
    include_disclaimer: bool = True

class EcogSummaryResponse(BaseModel):
    summary: str
api/v1/palliative.py

py
Copy code
from fastapi import APIRouter, HTTPException
from app.schemas.palliative import EcogSummaryRequest, EcogSummaryResponse

router = APIRouter(prefix="/palliative", tags=["palliative"])

ECOG_MAP = {
    0: ("ECOG 0 — Fully active",
        "Fully active; able to carry on all pre-disease activities without restriction."),
    1: ("ECOG 1 — Restricted in strenuous activity",
        "Restricted in physically strenuous activity but ambulatory and able to carry out light work."),
    2: ("ECOG 2 — Ambulatory, unable to work",
        "Ambulatory and capable of all selfcare but unable to carry out any work activities; up and about >50% of waking hours."),
    3: ("ECOG 3 — Limited self-care",
        "Capable of only limited selfcare; confined to bed or chair >50% of waking hours."),
    4: ("ECOG 4 — Completely disabled",
        "Completely disabled; cannot carry on any selfcare; totally confined to bed or chair."),
    5: ("ECOG 5 — Deceased", "—"),
}

@router.post("/ecog/summary", response_model=EcogSummaryResponse)
def ecog_summary(payload: EcogSummaryRequest):
    if payload.score not in ECOG_MAP:
        raise HTTPException(status_code=400, detail="Invalid ECOG score")

    title, definition = ECOG_MAP[payload.score]
    parts = [
        f"Score: {payload.score} — {title}.",
        f"Definition: {definition}"
    ]
    if payload.context:
        parts.append(f"Context: {payload.context}")
    if payload.clinician:
        parts.append(f"Clinician: {payload.clinician}")
    if payload.include_disclaimer:
        parts.append("Note: This tool supports, not replaces, clinical judgment.")

    return EcogSummaryResponse(summary=" ".join(parts))
Frontend Usage (sketch)
src/lib/api.ts

ts
Copy code
import { env } from "@/lib/env";

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Request failed");
  }
  return res.json() as Promise<T>;
}
In src/app/palliative/page.tsx (mutation idea)

ts
Copy code
import { useMutation } from "@tanstack/react-query";
import { fetchJson } from "@/lib/api";

type Resp = { summary: string };

const mutation = useMutation({
  mutationFn: (body: any) =>
    fetchJson<Resp>("/api/v1/palliative/ecog/summary", {
      method: "POST",
      body: JSON.stringify(body),
    }),
});
Runbook (local)
Option A — native

bash
Copy code
# backend
cd 20-backend/fastapi-service
uvicorn app.main:app --reload --port 8000

# frontend (new shell)
cd 10-apps/oncovista-cdss-shell
npm run dev
Option B — docker compose (target for M2)

bash
Copy code
docker compose up --build
Update .env.local in the app:

bash
Copy code
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
Branch, Tags, Issues
Working branch: m2-core-backend

Tag at completion: m2-core-backend

Suggested issues/PRs (create as separate items):

 backend: settings/logging skeleton

 backend: palliative router + schemas + tests

 frontend: API client + ECOG mutation

 dx: docker-compose + README

 ci: GitHub actions (python/node)

 docs: STATUS-M2 & API examples

Open Questions
Do we include authentication in M2 (JWT, Supabase Auth) or defer to M3?

Should we persist ECOG notes (per patient) now or after we agree on patient schema?

Preferred log format: JSON vs. concise key=value lines?

Any additional calculators to batch into M2 (e.g., Palliative Prognostic Index)?

pgsql
Copy code

### One-liner to create & commit the file

```powershell
# from repo root
mkdir .\docs -Force | Out-Null
@'
<<PASTE THE MARKDOWN ABOVE>>
'@ | Out-File .\docs\STATUS-M2.md -Encoding utf8

git add .\docs\STATUS-M2.md
git commit -m "docs: add STATUS-M2 plan (core backend + FE integration)"
````
