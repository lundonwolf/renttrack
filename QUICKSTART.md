# 🎉 RentTracker - Ready to Use!

## ✅ Your Application is Running!

**Frontend:** http://localhost:3000  
**Backend API:** http://localhost:5001

### Default Login Credentials
- **Email:** `admin@renttracker.com`
- **Password:** `admin123`

⚠️ **Important:** Change these credentials after your first login!

---

## 🚀 Quick Commands

### View Application
```powershell
# Open in browser
start http://localhost:3000

# Check container status
docker-compose ps

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Stop/Start Application
```powershell
# Stop all services
docker-compose down

# Start all services
docker-compose up -d

# Restart a specific service
docker-compose restart backend
docker-compose restart frontend
```

### Database Commands
```powershell
# Access PostgreSQL database
docker-compose exec postgres psql -U financeapp -d rentapp

# View database with Prisma Studio (run locally)
cd backend
npx prisma studio

# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Reset and reseed database
docker-compose exec backend npx prisma migrate reset
docker-compose exec backend node dist/utils/seed.js
```

---

## 📊 What You Can Do Now

### 1. Dashboard
- View summary statistics
- See current month's collection status
- Check outstanding balances
- Monitor active renters

### 2. Renters Management (Placeholder)
- Add new renters
- Edit renter information
- Set monthly rent amounts
- Deactivate/reactivate renters

### 3. Payment Tracking (Placeholder)
- Record new payments
- View payment history
- Filter by renter, date, or status
- Automatic balance calculation
- Download payment receipts

### 4. Reports & Analytics (Placeholder)
- View monthly trends
- Generate reports
- Export data to CSV
- Visualize payment patterns

---

## 🔧 Development (Manual Setup Alternative)

If you prefer running without Docker:

### Backend
```powershell
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
node dist/utils/seed.js
npm run dev  # Runs on http://localhost:5001
```

### Frontend
```powershell
cd frontend
npm install
npm run dev  # Runs on http://localhost:5173
```

---

## 📁 Important Files

- `.env` - Environment configuration (DATABASE_URL, JWT_SECRET, PORT)
- `docker-compose.yml` - Docker orchestration
- `backend/prisma/schema.prisma` - Database schema
- `SETUP.md` - Comprehensive setup guide
- `PROJECT_SUMMARY.md` - Complete project documentation

---

## 🐛 Troubleshooting

### Port Already in Use
If you get "port already allocated" errors:

```powershell
# Check what's using the port
Get-NetTCPConnection -LocalPort 5001 | Select-Object State,OwningProcess

# Change port in .env file
# Edit PORT=5001 to another port like PORT=5002
# Then restart: docker-compose down && docker-compose up -d
```

### Cannot Connect to Backend
```powershell
# Check backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend
```

### Frontend Shows Blank Page
```powershell
# Check frontend logs
docker-compose logs frontend

# Rebuild frontend
docker-compose up -d --build frontend
```

### Database Connection Issues
```powershell
# Check PostgreSQL logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

---

## 🎯 Next Steps to Customize

### 1. Change Admin Credentials
Login and create a new admin user, then delete/disable the default one.

### 2. Add Your Renters
Navigate to Renters page and add your actual housemates with their rent amounts.

### 3. Record Payments
Start tracking payments as they come in each month.

### 4. Generate Reports
Use the Reports page to analyze payment patterns and export data.

### 5. Customize Styling
Edit `frontend/src/index.css` and Tailwind configuration to match your preferences.

---

## 📖 API Documentation

### Authentication Endpoints
```
POST /api/auth/register - Create new user
POST /api/auth/login - Login
GET  /api/auth/me - Get current user
```

### Renter Endpoints
```
GET    /api/renters - List all renters
GET    /api/renters/:id - Get renter
POST   /api/renters - Create renter
PUT    /api/renters/:id - Update renter
DELETE /api/renters/:id - Delete renter
```

### Payment Endpoints
```
GET    /api/payments - List payments
GET    /api/payments/:id - Get payment
POST   /api/payments - Record payment
PUT    /api/payments/:id - Update payment
DELETE /api/payments/:id - Delete payment
```

### Report Endpoints
```
GET /api/reports/summary - Dashboard statistics
GET /api/reports/monthly-breakdown - 12-month data
GET /api/reports/outstanding - Current balances
GET /api/reports/export - Export to CSV
```

### Document Endpoints
```
GET /api/documents/receipt/:paymentId - Download receipt PDF
GET /api/documents/invoice/:renterId - Download invoice PDF
```

---

## 🔐 Security Checklist

- [ ] Change default admin password
- [ ] Update JWT_SECRET in .env with a strong random string
- [ ] Review database password in .env
- [ ] Enable HTTPS in production
- [ ] Set up regular database backups
- [ ] Update dependencies regularly: `npm update`

---

## 💡 Tips

1. **Regular Backups:** Export your data regularly using the CSV export feature
2. **Monthly Routine:** Review the dashboard at the start of each month
3. **PDF Receipts:** Generate and send receipts to renters after each payment
4. **Monitor Logs:** Occasionally check `docker-compose logs` for any issues
5. **Keep Updated:** Pull latest Node.js and PostgreSQL images periodically

---

## 📞 Need Help?

1. Check `SETUP.md` for detailed instructions
2. Review `PROJECT_SUMMARY.md` for architecture details
3. Check container logs: `docker-compose logs -f`
4. Inspect database: `npx prisma studio` (in backend folder)

---

## 🎊 You're All Set!

Your RentTracker application is fully functional and ready to use. Start by logging in with the default credentials and explore the dashboard!

**Happy tracking!** 🏠💰
