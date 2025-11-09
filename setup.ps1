# RentTracker Quick Start Script for PowerShell
# This script helps you set up and run the RentTracker application

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  RentTracker Setup Assistant" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✓ .env file created" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Edit the .env file and set your configuration!" -ForegroundColor Yellow
    Write-Host "   Especially: DATABASE_URL and JWT_SECRET" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "✓ .env file already exists" -ForegroundColor Green
}

# Prompt for setup method
Write-Host "Choose setup method:" -ForegroundColor Cyan
Write-Host "1. Docker (Recommended - Easiest)" -ForegroundColor White
Write-Host "2. Manual Setup (Backend + Frontend separately)" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Enter choice (1 or 2)"

if ($choice -eq "1") {
    Write-Host ""
    Write-Host "=== Docker Setup ===" -ForegroundColor Cyan
    Write-Host ""
    
    # Check if Docker is running
    try {
        docker ps | Out-Null
        Write-Host "✓ Docker is running" -ForegroundColor Green
    } catch {
        Write-Host "✗ Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
        exit 1
    }
    
    Write-Host ""
    Write-Host "Building and starting containers..." -ForegroundColor Yellow
    docker-compose up -d --build
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✓ Containers started successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Waiting for database to be ready..." -ForegroundColor Yellow
        Start-Sleep -Seconds 10
        
        Write-Host ""
        Write-Host "Running database migrations..." -ForegroundColor Yellow
        docker-compose exec backend npx prisma migrate deploy
        
        Write-Host ""
        $seedChoice = Read-Host "Do you want to seed the database with sample data? (y/n)"
        if ($seedChoice -eq "y") {
            Write-Host "Seeding database..." -ForegroundColor Yellow
            docker-compose exec backend npm run seed
            Write-Host ""
            Write-Host "✓ Database seeded!" -ForegroundColor Green
            Write-Host ""
            Write-Host "Default login credentials:" -ForegroundColor Cyan
            Write-Host "  Email: admin@example.com" -ForegroundColor White
            Write-Host "  Password: admin123" -ForegroundColor White
        }
        
        Write-Host ""
        Write-Host "==================================" -ForegroundColor Green
        Write-Host "  🎉 Setup Complete!" -ForegroundColor Green
        Write-Host "==================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Your application is now running at:" -ForegroundColor Cyan
        Write-Host "  Frontend: http://localhost:3000" -ForegroundColor White
        Write-Host "  Backend:  http://localhost:5000" -ForegroundColor White
        Write-Host ""
        Write-Host "To view logs:" -ForegroundColor Yellow
        Write-Host "  docker-compose logs -f" -ForegroundColor White
        Write-Host ""
        Write-Host "To stop the application:" -ForegroundColor Yellow
        Write-Host "  docker-compose down" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "✗ Failed to start containers" -ForegroundColor Red
        Write-Host "Check the error messages above for details" -ForegroundColor Yellow
    }
    
} elseif ($choice -eq "2") {
    Write-Host ""
    Write-Host "=== Manual Setup ===" -ForegroundColor Cyan
    Write-Host ""
    
    # Backend setup
    Write-Host "Setting up Backend..." -ForegroundColor Yellow
    Write-Host ""
    
    if (-not (Test-Path "backend\node_modules")) {
        Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
        Push-Location backend
        npm install
        Pop-Location
        Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "✓ Backend dependencies already installed" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "Generating Prisma client..." -ForegroundColor Yellow
    Push-Location backend
    npx prisma generate
    Pop-Location
    
    Write-Host ""
    $migrateChoice = Read-Host "Run database migrations? (y/n)"
    if ($migrateChoice -eq "y") {
        Push-Location backend
        npx prisma migrate deploy
        Pop-Location
        Write-Host "✓ Migrations complete" -ForegroundColor Green
    }
    
    Write-Host ""
    $seedChoice = Read-Host "Seed database with sample data? (y/n)"
    if ($seedChoice -eq "y") {
        Push-Location backend
        npm run seed
        Pop-Location
        Write-Host "✓ Database seeded" -ForegroundColor Green
        Write-Host ""
        Write-Host "Default login credentials:" -ForegroundColor Cyan
        Write-Host "  Email: admin@example.com" -ForegroundColor White
        Write-Host "  Password: admin123" -ForegroundColor White
    }
    
    # Frontend setup
    Write-Host ""
    Write-Host "Setting up Frontend..." -ForegroundColor Yellow
    Write-Host ""
    
    if (-not (Test-Path "frontend\node_modules")) {
        Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
        Push-Location frontend
        npm install
        Pop-Location
        Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "✓ Frontend dependencies already installed" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "==================================" -ForegroundColor Green
    Write-Host "  🎉 Setup Complete!" -ForegroundColor Green
    Write-Host "==================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "To start the application:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Start Backend (in one terminal):" -ForegroundColor Yellow
    Write-Host "   cd backend" -ForegroundColor White
    Write-Host "   npm run dev" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Start Frontend (in another terminal):" -ForegroundColor Yellow
    Write-Host "   cd frontend" -ForegroundColor White
    Write-Host "   npm run dev" -ForegroundColor White
    Write-Host ""
    Write-Host "The application will be available at:" -ForegroundColor Cyan
    Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
    Write-Host "  Backend:  http://localhost:5000" -ForegroundColor White
    Write-Host ""
    
} else {
    Write-Host "Invalid choice. Exiting." -ForegroundColor Red
    exit 1
}
