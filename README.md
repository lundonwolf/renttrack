# Rent Tracker Application

A modern web application for tracking rent payments from housemates with PostgreSQL database, receipt generation, and comprehensive reporting.

## Features

- 🏠 **Renter Management**: Create, edit, and delete renter profiles
- 💰 **Payment Tracking**: Record partial or full payments with automatic balance calculation
- 🧾 **Receipts & Invoices**: Generate PDF receipts and invoices
- 📊 **Statistics & Reports**: View payment history, outstanding balances, and visual charts
- 🔐 **Authentication**: Secure landlord login
- 🐳 **Docker Ready**: Easy deployment with Docker Compose

## Tech Stack

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- PDFKit for receipt generation

### Frontend
- React 18 + TypeScript
- Vite
- Recharts for data visualization
- Tailwind CSS for styling
- React Router for navigation

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Docker & Docker Compose (optional)

## Quick Start

### Option 1: Docker (Recommended)

1. Clone the repository and navigate to the project directory
2. Copy environment file:
   ```bash
   cp .env.example .env
   ```
3. Start with Docker Compose:
   ```bash
   docker-compose up -d
   ```
4. Access the application at `http://localhost:3000`

### Option 2: Manual Setup

#### 1. Setup PostgreSQL

Create a database for the application:
```sql
CREATE DATABASE rent_tracker;
```

#### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=rent_tracker
DATABASE_USER=your_username
DATABASE_PASSWORD=your_password
DATABASE_URL=postgresql://${DATABASE_USER}:${DATABASE_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT}/${DATABASE_NAME}

JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

#### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

#### 4. Run Database Migrations

```bash
npx prisma migrate dev
npx prisma generate
```

#### 5. Seed Initial Data (Optional)

```bash
npm run seed
```

#### 6. Start Backend Server

```bash
npm run dev
```

Backend will run on `http://localhost:5000`

#### 7. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

#### 8. Start Frontend Development Server

```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Project Structure

```
rent-tracker/
├── backend/
│   ├── src/
│   │   ├── models/          # Prisma schema and models
│   │   ├── services/        # Business logic and database queries
│   │   ├── controllers/     # Route handlers
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Authentication, error handling
│   │   ├── utils/           # Helper functions, PDF generation
│   │   └── server.ts        # Express server setup
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── migrations/      # Database migrations
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API client
│   │   ├── contexts/        # React contexts (auth)
│   │   ├── types/           # TypeScript types
│   │   └── App.tsx          # Main app component
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new landlord
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Renters
- `GET /api/renters` - List all renters
- `POST /api/renters` - Create renter
- `GET /api/renters/:id` - Get renter details
- `PUT /api/renters/:id` - Update renter
- `DELETE /api/renters/:id` - Delete renter

### Payments
- `GET /api/payments` - List all payments (with filters)
- `POST /api/payments` - Record payment
- `GET /api/payments/:id` - Get payment details
- `PUT /api/payments/:id` - Update payment
- `DELETE /api/payments/:id` - Delete payment

### Reports
- `GET /api/reports/summary` - Get summary statistics
- `GET /api/reports/monthly` - Get monthly breakdown
- `GET /api/reports/renter/:id` - Get renter payment history
- `GET /api/reports/export` - Export to CSV

### Documents
- `GET /api/documents/receipt/:paymentId` - Generate receipt PDF
- `GET /api/documents/invoice/:renterId` - Generate invoice PDF

## Default Login

After seeding:
- Email: `admin@renttracker.com`
- Password: `admin123`

**⚠️ Change this immediately in production!**

## Development

### Database Migrations

Create a new migration:
```bash
cd backend
npx prisma migrate dev --name description_of_change
```

### Reset Database

```bash
npx prisma migrate reset
```

### Prisma Studio

View and edit data in browser:
```bash
npx prisma studio
```

## Production Deployment

1. Set `NODE_ENV=production` in environment variables
2. Use strong `JWT_SECRET`
3. Use secure PostgreSQL credentials
4. Enable SSL for PostgreSQL connection
5. Build frontend: `cd frontend && npm run build`
6. Serve frontend build with a static file server or reverse proxy
7. Use process manager like PM2 for backend

## Environment Variables Reference

### Backend (.env)
- `DATABASE_HOST` - PostgreSQL host
- `DATABASE_PORT` - PostgreSQL port (default: 5432)
- `DATABASE_NAME` - Database name
- `DATABASE_USER` - Database user
- `DATABASE_PASSWORD` - Database password
- `DATABASE_URL` - Full PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `PORT` - Backend server port (default: 5000)
- `NODE_ENV` - Environment (development/production)

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
# renttrack
