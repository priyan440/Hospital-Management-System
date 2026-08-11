# HMS Build and Package Script for Unified JAR Deployment

Write-Host "==========================================" -ForegroundColor Green
Write-Host "Building HMS Application" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green

# 1. Build frontend
Write-Host "`n[1/4] Building Frontend..." -ForegroundColor Cyan
Push-Location frontend
Write-Host "Running npm install..." -ForegroundColor Yellow
npm install
Write-Host "Running npm run build..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Frontend build failed!" -ForegroundColor Red
    Pop-Location
    Exit 1
}
Pop-Location

# 2. Clear backend static directory
Write-Host "`n[2/4] Preparing backend static directory..." -ForegroundColor Cyan
$staticDir = "backend/src/main/resources/static"
if (-Not (Test-Path $staticDir)) {
    New-Item -ItemType Directory -Path $staticDir -Force | Out-Null
} else {
    Remove-Item -Recurse -Force "$staticDir/*" -ErrorAction SilentlyContinue
}

# 3. Copy frontend assets
Write-Host "`n[3/4] Copying frontend assets to backend static resources..." -ForegroundColor Cyan
Copy-Item -Recurse -Force "frontend/dist/*" $staticDir
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to copy static assets!" -ForegroundColor Red
    Exit 1
}

# 4. Package backend
Write-Host "`n[4/4] Packaging backend into unified JAR..." -ForegroundColor Cyan
Push-Location backend
Write-Host "Running maven package..." -ForegroundColor Yellow
mvn clean package -DskipTests
if ($LASTEXITCODE -ne 0) {
    Write-Host "Backend packaging failed!" -ForegroundColor Red
    Pop-Location
    Exit 1
}
Pop-Location

Write-Host "`n==========================================" -ForegroundColor Green
Write-Host "SUCCESS: Unified HMS JAR is ready!" -ForegroundColor Green
Write-Host "Location: backend/target/hms-0.0.1-SNAPSHOT.jar" -ForegroundColor Green
Write-Host "To run the app: java -jar backend/target/hms-0.0.1-SNAPSHOT.jar" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
