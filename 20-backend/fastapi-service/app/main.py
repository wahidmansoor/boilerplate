from typing import List, Dict
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    API_TITLE: str = "OncoVista FastAPI"
    API_VERSION: str = "0.1.0"
    # Exact allowed web origins (comma-separated, no spaces)
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    class Config:
        env_file = ".env"

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in (self.CORS_ORIGINS or "").split(",") if o.strip()]

settings = Settings()

app = FastAPI(title=settings.API_TITLE, version=settings.API_VERSION)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

@app.get("/healthz")
def healthz():
    return {"status": "ok"}

@app.get("/")
def root():
    return {"name": settings.API_TITLE, "version": settings.API_VERSION}

# ---------- New endpoint: /api/ecog/normalize ----------
class EcogNormalizeIn(BaseModel):
    score: int = Field(..., ge=0, le=4, description="ECOG score 0–4")

class EcogNormalizeOut(BaseModel):
    score: int
    label: str
    description: str
    advice: str

_ECOG_MAP: Dict[int, Dict[str, str]] = {
    0: {"label": "ECOG 0 (Fully active)",
        "desc": "No restrictions; fully active and able to carry on all pre-disease activities.",
        "advice": "Proceed with full-intensity therapy as clinically indicated."},
    1: {"label": "ECOG 1 (Restricted in strenuous activity)",
        "desc": "Ambulatory; light work possible.",
        "advice": "Most regimens acceptable; monitor tolerance."},
    2: {"label": "ECOG 2 (Ambulatory >50% daytime, unable to work)",
        "desc": "Self-care capable; out of bed more than 50% of the time.",
        "advice": "Consider dose-reduced regimens or supportive focus."},
    3: {"label": "ECOG 3 (Limited self-care)",
        "desc": "Confined to bed/chair more than 50% of daytime.",
        "advice": "Prioritize symptom control; weigh chemo risk/benefit."},
    4: {"label": "ECOG 4 (Completely disabled)",
        "desc": "Bedbound; no self‑care.",
        "advice": "Focus on comfort measures; avoid burdensome interventions."},
}

@app.post("/api/ecog/normalize", response_model=EcogNormalizeOut)
def ecog_normalize(payload: EcogNormalizeIn):
    meta = _ECOG_MAP.get(payload.score)
    if not meta:
        raise HTTPException(status_code=400, detail="Score must be 0–4.")
    return EcogNormalizeOut(
        score=payload.score,
        label=meta["label"],
        description=meta["desc"],
        advice=meta["advice"],
    )
