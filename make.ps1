param([Parameter(Position=0)][string]$Task = "help")

function Run($Path, $Cmd) {
  Push-Location $Path
  try {
    Write-Host " $Cmd" -ForegroundColor Cyan
    iex $Cmd
  } finally {
    Pop-Location
  }
}

switch ($Task) {
  "dev:web"      { Run "10-apps\oncovista-cdss-shell" "npm run dev"; break }
  "lint:web"     { Run "10-apps\oncovista-cdss-shell" "npm run lint -- --no-cache"; break }
  "typecheck"    { Run "10-apps\oncovista-cdss-shell" "npx tsc --noEmit"; break }
  "build:web"    {
    Push-Location "10-apps\oncovista-cdss-shell"
    try {
      if (-not $env:NEXT_PUBLIC_API_URL) { $env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:8000" }
      Write-Host " NEXT_PUBLIC_API_URL=$($env:NEXT_PUBLIC_API_URL) npm run build" -ForegroundColor Cyan
      npm run build
    } finally {
      Pop-Location
    }
    break
  }

  "dev:api"      { Run "20-backend\fastapi-service" "python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"; break }
  "test:api"     { Run "20-backend\fastapi-service" "python -m pytest -q"; break }

  "up"           { Run "." "docker compose up --build"; break }
  "down"         { Run "." "docker compose down"; break }
  "logs:api"     { Run "." "docker compose logs -f api"; break }
  "logs:web"     { Run "." "docker compose logs -f web"; break }

  "help" { @"
Usage: .\make.ps1 <task>

Web / Next.js:
  dev:web        Run Next.js dev server
  lint:web       ESLint
  typecheck      TypeScript check
  build:web      Next.js build (uses NEXT_PUBLIC_API_URL, defaults to http://127.0.0.1:8000)

API / FastAPI:
  dev:api        Run uvicorn with reload
  test:api       Run pytest (python -m pytest -q)

Docker Compose:
  up             Build & start api + web
  down           Stop stack
  logs:api       Follow API logs
  logs:web       Follow Web logs
"@ ; break }

  default { Write-Host "Unknown task: $Task" -ForegroundColor Red; .\make.ps1 help; break }
}
