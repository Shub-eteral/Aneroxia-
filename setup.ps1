# Setup script for Serenity Mental Wellness Platform on Windows
Write-Host "Setting up Serenity Mental Wellness Platform..." -ForegroundColor Green

# 1. Copy env file
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example. Please update secrets if needed." -ForegroundColor Yellow
} else {
    Write-Host ".env already exists, skipping." -ForegroundColor Gray
}

# 2. Build local environment message
Write-Host "Setup finished. To launch:" -ForegroundColor Green
Write-Host "  1. Start Docker compose: docker compose up -d"
Write-Host "  2. Run Python seed script in apps/backend: python scripts/seed.py"
Write-Host "  3. Start dev environments with: pnpm dev or npm run dev" -ForegroundColor Green