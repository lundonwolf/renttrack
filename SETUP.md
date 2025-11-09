# RentTracker - Setup and Installation Guide

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18+ and npm
- PostgreSQL 14+
- Docker and Docker Compose (optional, for containerized deployment)

## Quick Start with Docker

The fastest way to get started is using Docker Compose:

```bash
# 1. Clone/navigate to the project
cd RentTracker

# 2. Create environment file
cp .env.example .env

# 3. Edit .env with your settings (especially DATABASE_URL and JWT_SECRET)

# 4. Start all services
docker-compose up -d

# 5. Run database migrations
docker-compose exec backend npx prisma migrate deploy

# 6. Seed the database
docker-compose exec backend npm run seed
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

**Default credentials:** admin@example.com / admin123

---

## Manual Setup

### Step 1: Database Setup

Create a PostgreSQL database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE renttracker;

# Exit psql
\q
```

### Step 2: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp ../.env.example .env

# Edit .env with your database connection details
# Example DATABASE_URL:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/renttracker"

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# (Optional) Seed the database with sample data
npm run seed
```

### Step 3: Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install
```

### Step 4: Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will start on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will start on http://localhost:5173

---

## Environment Variables

### Backend (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/renttracker"

# JWT Authentication
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN=7d

# CORS (frontend URL)
CORS_ORIGIN=http://localhost:5173
```

### Frontend (vite handles this automatically)

The frontend is configured to proxy API requests to `http://localhost:5000` in development mode (see `vite.config.ts`).

For production builds, set `VITE_API_URL` environment variable:
```bash
VITE_API_URL=https://your-api-domain.com npm run build
```

---

## Database Management

### View Database with Prisma Studio

```bash
cd backend
npx prisma studio
```

Opens a GUI at http://localhost:5555 to view and edit database records.

### Create New Migration

After modifying `backend/prisma/schema.prisma`:

```bash
cd backend
npx prisma migrate dev --name description_of_changes
```

### Reset Database

```bash
cd backend
npx prisma migrate reset
npm run seed  # Re-seed with sample data
```

---

## Default Credentials

After running the seed script, you can log in with:

**Email:** admin@example.com  
**Password:** admin123

⚠️ **Important:** Change these credentials in production!

---

## Project Structure

```
RentTracker/
├── backend/                 # Node.js + Express + Prisma backend
│   ├── prisma/             # Database schema and migrations
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/         # Database connection
│   │   ├── routes/         # API route definitions
│   │   ├── services/       # Business logic
│   │   └── utils/          # PDF generation, seeding
│   └── package.json
│
├── frontend/               # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # React contexts (Auth)
│   │   ├── pages/         # Route pages
│   │   ├── services/      # API client
│   │   └── types/         # TypeScript definitions
│   └── package.json
│
├── docker-compose.yml     # Docker orchestration
└── README.md             # Project overview
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Renters
- `GET /api/renters` - List all renters
- `GET /api/renters/:id` - Get renter details
- `POST /api/renters` - Create new renter
- `PUT /api/renters/:id` - Update renter
- `DELETE /api/renters/:id` - Delete renter
- `GET /api/renters/:id/outstanding` - Get outstanding balance

### Payments
- `GET /api/payments` - List all payments (with filters)
- `GET /api/payments/:id` - Get payment details
- `POST /api/payments` - Record new payment
- `PUT /api/payments/:id` - Update payment
- `DELETE /api/payments/:id` - Delete payment

### Reports
- `GET /api/reports/summary` - Summary statistics
- `GET /api/reports/monthly-breakdown` - 12-month breakdown
- `GET /api/reports/renter/:id/history` - Renter payment history
- `GET /api/reports/outstanding` - Outstanding balances
- `GET /api/reports/export` - Export to CSV

### Documents
- `GET /api/documents/receipt/:paymentId` - Download payment receipt PDF
- `GET /api/documents/invoice/:renterId` - Download invoice PDF

---

## Development

### Backend Development

```bash
cd backend
npm run dev          # Start with hot reload
npm run build        # Build for production
npm start            # Run production build
npm run lint         # Run ESLint
```

### Frontend Development

```bash
cd frontend
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

---

## Production Deployment

### Docker Deployment (Recommended)

```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Deployment

1. **Backend:**
```bash
cd backend
npm ci --production
npx prisma generate
npx prisma migrate deploy
npm run build
npm start
```

2. **Frontend:**
```bash
cd frontend
npm ci
VITE_API_URL=https://your-api.com npm run build
# Deploy the 'dist' folder to your static hosting
```

---

## Troubleshooting

### "Cannot connect to database"
- Check PostgreSQL is running
- Verify `DATABASE_URL` in `.env`
- Ensure database exists: `psql -U postgres -c "CREATE DATABASE renttracker;"`

### "JWT token invalid"
- Clear localStorage in browser (F12 > Application > Local Storage)
- Ensure `JWT_SECRET` is consistent in `.env`

### Port already in use
- Backend: Change `PORT` in `.env`
- Frontend: Change port in `vite.config.ts`

### Prisma errors
```bash
cd backend
npx prisma generate
npx prisma migrate reset
```

---

## Features

✅ **User Authentication** - JWT-based secure login/registration  
✅ **Renter Management** - CRUD operations for tenant profiles  
✅ **Payment Tracking** - Record payments with automatic status calculation  
✅ **Balance Calculation** - Automatic outstanding balance tracking  
✅ **PDF Generation** - Receipts and invoices  
✅ **Reports & Analytics** - Summary statistics and monthly breakdowns  
✅ **Data Export** - CSV export functionality  
✅ **Docker Support** - Easy containerized deployment  

---

## Next Steps

1. Change default admin credentials
2. Configure environment variables for production
3. Set up SSL/TLS certificates
4. Configure backup strategy for database
5. Implement email notifications (stretch goal)
6. Add more detailed charts to Reports page

---

## Support

For issues or questions, refer to:
- Backend API documentation: http://localhost:5000/api-docs (if implemented)
- Check logs: `docker-compose logs -f` or console output
- Database inspection: `npx prisma studio`

---

## License

This project is provided as-is for rent tracking purposes.
