from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    API_TITLE: str = "FastAPI Service"
    API_VERSION: str = "0.1.0"
    CORS_ORIGINS: str = "*"  # comma-separated list
    class Config:
        env_file = ".env"

settings = Settings()

app = FastAPI(title=settings.API_TITLE, version=settings.API_VERSION)

origins = [o.strip() for o in (settings.CORS_ORIGINS or "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/healthz")
def healthz():
    return {"status": "ok"}

@app.get("/")
def root():
    return {"name": settings.API_TITLE, "version": settings.API_VERSION}
