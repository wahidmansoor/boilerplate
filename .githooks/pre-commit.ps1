param()
$ErrorActionPreference = "Stop"

Write-Host " web: lint" -ForegroundColor Cyan
.\make.ps1 lint:web

Write-Host " web: typecheck" -ForegroundColor Cyan
.\make.ps1 typecheck

# Optional API tests: run only if pytest is installed AND tests folder exists
$hasPyTest = $false
try {
  pip show pytest *> $null
  if ($LASTEXITCODE -eq 0) { $hasPyTest = $true }
} catch { $hasPyTest = $false }

$hasTests = Test-Path "20-backend\fastapi-service\tests"

if ($hasTests -and $hasPyTest) {
  Write-Host " api: tests" -ForegroundColor Cyan
  .\make.ps1 test:api
} else {
  Write-Host " skipping api tests (pytest or tests folder missing)" -ForegroundColor Yellow
}
