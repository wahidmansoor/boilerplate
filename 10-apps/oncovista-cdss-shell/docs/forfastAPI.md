## 1) FastAPI: settings, logging, schemas, router, main

> This will scaffold `core/`, `schemas/`, and `api/v1/` and replace `app/main.py`.

<pre class="overflow-visible!" data-start="375" data-end="4701"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-powershell"><span># === Backend files ===
Set-Location D:\01_mega_pearls_of_wisdom\20-backend\fastapi-service

mkdir .\app\core -Force | Out-Null
mkdir .\app\api\v1 -Force | Out-Null
mkdir .\app\schemas -Force | Out-Null

@'
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    API_TITLE: str = "OncoVista FastAPI"
    API_VERSION: str = "0.1.0"
    # Comma-separated list of origins (e.g. "http://localhost:3000,http://127.0.0.1:3000")
    CORS_ORIGINS: str = "http://localhost:3000"

    class Config:
        env_file = ".env"

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in (self.CORS_ORIGINS or "").split(",") if o.strip()]
'@ | Out-File .\app\core\settings.py -Encoding utf8

@'
import logging
import sys
from uvicorn.logging import DefaultFormatter

def setup_logging():
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(DefaultFormatter(fmt="%(levelprefix)s %(message)s"))
    root = logging.getLogger()
    root.handlers.clear()
    root.addHandler(handler)
    root.setLevel(logging.INFO)
'@ | Out-File .\app\core\logging.py -Encoding utf8

@'
from pydantic import BaseModel, Field

class EcogSummaryRequest(BaseModel):
    score: int = Field(ge=0, le=5)
    clinician: str | None = None
    context: str = "Palliative consultation (ECOG scale)"
    include_disclaimer: bool = True

class EcogSummaryResponse(BaseModel):
    summary: str
'@ | Out-File .\app\schemas\palliative.py -Encoding utf8

@'
from fastapi import APIRouter, HTTPException
from app.schemas.palliative import EcogSummaryRequest, EcogSummaryResponse

router = APIRouter(prefix="/palliative", tags=["palliative"])

ECOG_MAP: dict[int, tuple[str, str]] = {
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
def ecog_summary(payload: EcogSummaryRequest) -> EcogSummaryResponse:
    if payload.score not in ECOG_MAP:
        raise HTTPException(status_code=400, detail="Invalid ECOG score")

    title, definition = ECOG_MAP[payload.score]
    parts: list[str] = [
        f"Score: {payload.score} — {title}.",
        f"Definition: {definition}",
    ]
    if payload.context:
        parts.append(f"Context: {payload.context}")
    if payload.clinician:
        parts.append(f"Clinician: {payload.clinician}")
    if payload.include_disclaimer:
        parts.append("Note: This tool supports, not replaces, clinical judgment.")

    return EcogSummaryResponse(summary=" ".join(parts))
'@ | Out-File .\app\api\v1\palliative.py -Encoding utf8

@'
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.settings import Settings
from app.core.logging import setup_logging
from app.api.v1.palliative import router as palliative_router

settings = Settings()
setup_logging()

app = FastAPI(title=settings.API_TITLE, version=settings.API_VERSION)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health
@app.get("/healthz")
def healthz():
    return {"status": "ok"}

# Global error handler -> consistent shape
@app.exception_handler(Exception)
async def global_exc_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"error": {"code": "internal_error", "message": "Unexpected server error"}},
    )

# API v1
app.include_router(palliative_router, prefix="/api/v1")
'@ | Out-File .\app\main.py -Encoding utf8
</span></code></div></div></pre>

**Run it (if not already running):**

<pre class="overflow-visible!" data-start="4740" data-end="4820"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-powershell"><span># in fastapi-service
uvicorn app.main:app --reload --port 8000
</span></code></div></div></pre>

---

## 2) Frontend: tiny API helper + (optional) server-summary component

> These won’t disturb your current UI. The helper is standalone; the component is optional and can be dropped into the Palliative page whenever you like.

<pre class="overflow-visible!" data-start="5053" data-end="7565"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-powershell"><span># === Frontend files ===
Set-Location D:\01_mega_pearls_of_wisdom\10-apps\oncovista-cdss-shell

mkdir .\src\lib -Force | Out-Null
@'
import { env } from "@/lib/env";

/** Simple JSON fetcher that surfaces backend errors nicely. */
export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  const text = await res.text();
  if (!res.ok) {
    try {
      const j = text ? JSON.parse(text) : null;
      const msg = j?.error?.message || j?.detail || text || "Request failed";
      throw new Error(msg);
    } catch {
      throw new Error(text || "Request failed");
    }
  }
  return (text ? JSON.parse(text) : {}) as T;
}
'@ | Out-File .\src\lib\api.ts -Encoding utf8

mkdir .\src\components\palliative -Force | Out-Null
@'
"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import CopySummary from "@/components/common/CopySummary";
import { fetchJson } from "@/lib/api";

type Props = { score?: string };

export default function ServerEcogSummary({ score }: Props) {
  const m = useMutation({
    mutationFn: async () => {
      if (!score) throw new Error("Select ECOG first");
      return fetchJson<{ summary: string }>("/api/v1/palliative/ecog/summary", {
        method: "POST",
        body: JSON.stringify({
          score: Number(score),
          context: "Palliative consultation (ECOG scale)",
          include_disclaimer: true,
        }),
      });
    },
  });

  return (
    <div className="rounded-lg border p-4 space-y-2">
      <div className="flex items-center gap-2">
        <Button onClick={() => m.mutate()} disabled={!score || m.isPending}>
          Generate server summary
        </Button>
        {m.isPending && (
          <span className="text-xs text-muted-foreground">Contacting backend…</span>
        )}
        {m.isError && (
          <Badge variant="destructive">
            Error: {(m.error as Error).message}
          </Badge>
        )}
      </div>

      {m.data?.summary ? (
        <>
          <pre className="text-sm whitespace-pre-wrap leading-relaxed">
            {m.data.summary}
          </pre>

          <CopySummary text={m.data.summary} />
        </>
      ) : null}
    </div>

);
}
'@ | Out-File .\src\components\palliative\ServerEcogSummary.tsx -Encoding utf8
</span></code></div></div></pre>

### (Optional) render the server summary on the Palliative page

1. Open `src/app/palliative/page.tsx`
2. Add:

<pre class="overflow-visible!" data-start="7677" data-end="7761"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-ts"><span><span>import</span><span></span><span>ServerEcogSummary</span><span></span><span>from</span><span></span><span>"@/components/palliative/ServerEcogSummary"</span><span>;
</span></span></code></div></div></pre>

3. Render it anywhere on the page (e.g., under your existing card):

<pre class="overflow-visible!" data-start="7830" data-end="7876"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-tsx"><span><span><</span><span>ServerEcogSummary</span><span> score={value} />
</span></span></code></div></div></pre>

---

## 3) Verify

- Backend:
  - `curl http://127.0.0.1:8000/healthz` → `{"status":"ok"}`
  - `curl -X POST http://127.0.0.1:8000/api/v1/palliative/ecog/summary -H "Content-Type: application/json" -d "{\"score\":3}"`
- Frontend:
  - Ensure `.env.local` has **one** `NEXT_PUBLIC_API_URL` (e.g. `http://127.0.0.1:8000`)
  - Hard refresh the app, choose an ECOG score, click **Generate server summary**

---

## 4) Commit

<pre class="overflow-visible!" data-start="8300" data-end="8451"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-powershell"><span># from repo root
git add .
git commit -m "feat(m2): FastAPI v1 palliative ecog endpoint + FE api helper and server summary component"</span></code></div></div></pre>
