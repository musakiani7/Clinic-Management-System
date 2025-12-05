# MediCore Clinic - React Frontend Quick Start
# Run this script in PowerShell from the DCMS directory

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   MediCore Clinic - React Frontend Setup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if frontend folder exists
if (-Not (Test-Path ".\frontend")) {
    Write-Host "❌ Error: frontend folder not found!" -ForegroundColor Red
    Write-Host "Please make sure you're in the DCMS directory" -ForegroundColor Yellow
    exit 1
}

# Navigate to frontend directory
Write-Host "📂 Navigating to frontend directory..." -ForegroundColor Yellow
Set-Location -Path ".\frontend"

# Check if node_modules exists
if (-Not (Test-Path ".\node_modules")) {
    Write-Host ""
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    Write-Host "This may take a few minutes..." -ForegroundColor Gray
    npm install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Dependencies already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   Setup Complete! Starting Dev Server..." -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Starting React development server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "📝 Important:" -ForegroundColor Cyan
Write-Host "   - Frontend will run on: http://localhost:3000" -ForegroundColor White
Write-Host "   - Backend should run on: http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "💡 Make sure your backend server is running!" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""

# Start development server
npm run dev
