param(
  [string]$SiteId = "22e0e8b9-c3f4-4341-813f-cd7b7de9aab5",
  [switch]$SkipChecks
)

$ErrorActionPreference = "Stop"

Write-Host "Gold Macro Dashboard manual Netlify deploy" -ForegroundColor Cyan
Write-Host "Site ID: $SiteId" -ForegroundColor DarkCyan

if (-not $SkipChecks) {
  Write-Host "Running tests..." -ForegroundColor Yellow
  npm test

  Write-Host "Running typecheck..." -ForegroundColor Yellow
  npm run typecheck

  Write-Host "Running lint..." -ForegroundColor Yellow
  npm run lint
}

Write-Host "Running production build..." -ForegroundColor Yellow
npm run build

Write-Host "Deploying to Netlify production..." -ForegroundColor Yellow
npx netlify deploy --prod --build --site $SiteId

Write-Host "Deploy command finished." -ForegroundColor Green
