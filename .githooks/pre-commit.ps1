param()
$ErrorActionPreference = "Stop"

Write-Host " web: lint" -ForegroundColor Cyan
.\make.ps1 lint:web

Write-Host " web: typecheck" -ForegroundColor Cyan
.\make.ps1 typecheck

# Optional API tests: run only if pytest + tests folder exist
$hasPyTest = $false
try {
  python - <<'PY'
import importlib, sys
sys.exit(0 if importlib.util.find_spec("pytest") else 1)
PY
  if ($LASTEXITCODE -eq 0) { $hasPyTest = $true }
} catch { $hasPyTest = $false }

if (Test-Path "20-backend\fastapi-service\tests" -and $hasPyTest) {
  Write-Host " api: tests" -ForegroundColor Cyan
  .\make.ps1 test:api
} else {
  Write-Host " skipping api tests (pytest or tests folder missing)" -ForegroundColor Yellow
}
