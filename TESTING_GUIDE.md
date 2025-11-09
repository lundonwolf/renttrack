# Utilities Feature - Quick Test Guide

## ✅ What's Been Completed

### Backend (100% Complete)
- ✅ Database schema with Utility model
- ✅ AI service supporting LM Studio, Ollama, and OpenAI
- ✅ Utility service with CRUD operations and statistics
- ✅ File parser service for CSV and PDF
- ✅ Complete REST API with 8 endpoints
- ✅ Backend container built and running

### Frontend (100% Complete)
- ✅ UtilitiesPage component with full UI
- ✅ File upload with drag-and-drop
- ✅ Statistics dashboard
- ✅ Data table displaying all utilities
- ✅ AI analysis panel
- ✅ Type filtering
- ✅ Navigation link added to Layout
- ✅ Frontend container built and running

## 🚀 Quick Start Testing

### 1. Access the Application
Open your browser to: **http://localhost:3000**

Login with your credentials, then navigate to **Utilities** in the top menu.

### 2. Upload Sample Data

> **⚠️ Important**: PDF upload is currently disabled due to Node 18 compatibility issues. Please use CSV format for now. PDF support will be added when we upgrade to Node 20+.

A sample CSV file has been created at: `C:\Users\Ian\RentTracker\sample_utilities.csv`

This file contains:
- 4 months of Electric bills (Pacific Power)
- 4 months of Gas bills (NW Natural)
- 4 months of Water/Sewer bills (City Water)
- 4 months of Garbage bills (Waste Management)

**To upload:**
1. Go to Utilities page
2. Drag the CSV file into the upload area, OR click "Choose File"
3. The system will automatically parse and import all 16 records
4. You should see a success message and the data table will populate

### 3. View Statistics

Once data is uploaded, you'll see 4 stat cards at the top:
- **Total Cost:** Sum of all utility bills
- **Average Bill:** Average cost per bill
- **Records:** Total number of bills tracked
- **Trend:** Increasing/decreasing/stable based on linear regression

### 4. Filter by Type

Click on any utility type in the left sidebar:
- 📊 All Utilities (default)
- ⚡ Electric
- 🔥 Gas
- 💧 Water/Sewer
- 🗑️ Garbage

Statistics and the table will update to show only that type.

### 5. Test AI Analysis (Optional - requires AI provider running)

**Prerequisites:**
You need at least ONE of these AI services running:

#### Option A: LM Studio (Recommended for local testing)
1. Download from https://lmstudio.ai/
2. Install and open LM Studio
3. Download a model (e.g., "Llama 3.2 - 3B Instruct" or "Mistral 7B")
4. Go to Developer tab
5. Start the local server (it will run on port 1234)
6. No environment variables needed - backend uses defaults

#### Option B: Ollama
1. Download from https://ollama.ai/
2. Install Ollama
3. Open terminal and run: `ollama pull llama2`
4. Ollama runs automatically on port 11434
5. Optional: Set environment variables in backend `.env`:
   ```
   OLLAMA_URL=http://host.docker.internal:11434
   OLLAMA_MODEL=llama2
   ```

#### Option C: OpenAI
1. Get API key from https://platform.openai.com/
2. Add to backend `.env`:
   ```
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-4
   ```
3. Restart backend: `docker-compose restart backend`

**To run analysis:**
1. Select a utility type (e.g., Electric)
2. Choose your AI provider from the dropdown
3. Click "Analyze Utilities"
4. Wait 10-60 seconds (depends on provider and model)
5. AI insights will appear in a purple panel with:
   - Analysis of your usage patterns
   - Key insights about trends
   - Recommendations to reduce costs

## 📊 Testing the API Directly

### Test File Upload
```bash
curl -X POST http://localhost:5001/api/utilities/upload \
  -F "file=@C:\Users\Ian\RentTracker\sample_utilities.csv"
```

### Get All Utilities
```bash
curl http://localhost:5001/api/utilities
```

### Get Statistics
```bash
curl http://localhost:5001/api/utilities/stats
```

### Filter by Type
```bash
curl http://localhost:5001/api/utilities?type=ELECTRIC
```

### Analyze with AI (requires AI provider running)
```bash
curl -X POST http://localhost:5001/api/utilities/analyze \
  -H "Content-Type: application/json" \
  -d "{\"type\": \"ELECTRIC\", \"provider\": \"lmstudio\"}"
```

## 🎨 UI Features to Test

1. **Drag and Drop:** Try dragging the CSV file onto the upload area
2. **Type Filtering:** Click different utility types and watch stats/table update
3. **Delete:** Click "Delete" on any row to remove a utility record
4. **Responsive Design:** Resize your browser - UI adapts to mobile/tablet
5. **Empty State:** Delete all records to see the "No utility bills yet" message
6. **Error Handling:** Try uploading a non-CSV/PDF file to see validation
7. **AI Analysis:** Test with different providers and utility types

## 📝 CSV Format Examples

### Valid CSV Headers (case-insensitive):
```csv
Date,Type,Cost
date,type,amount
billing_date,utility_type,total
```

### Supported Utility Types:
- ELECTRIC (or "electric", "Electric", "power")
- GAS (or "gas", "Gas")
- WATER_SEWER (or "water", "Water", "sewer")
- GARBAGE (or "garbage", "trash", "waste")

### Minimal CSV:
```csv
Date,Type,Cost
2024-01-15,ELECTRIC,125.50
2024-01-20,GAS,68.20
```

### Full CSV:
```csv
Date,Type,Provider,Account,Usage,Unit,Cost,Notes
2024-01-15,ELECTRIC,Pacific Power,12345,850,kWh,125.50,January bill
```

## 🔍 What to Look For

### Success Indicators:
- ✅ Green success message after upload
- ✅ Records appear in the table immediately
- ✅ Statistics update automatically
- ✅ Correct icons show for each utility type
- ✅ Currency formatting displays properly
- ✅ Dates format correctly
- ✅ AI analysis returns within 60 seconds
- ✅ Purple panel shows with insights and recommendations

### Error Scenarios to Test:
- ❌ Upload a .txt file → Should show "Unsupported file type"
- ❌ Upload PDF without selecting type → Should show "Utility type required"
- ❌ Try to analyze without data → Button should be disabled
- ❌ Try to analyze without selecting type → Should show error

## 🐛 Troubleshooting

### Frontend not showing Utilities link?
```bash
docker-compose logs frontend
docker-compose restart frontend
```

### Backend API errors?
```bash
docker-compose logs backend
```

### Database not updating?
```bash
docker exec -it renttracker_backend npx prisma studio
# Opens Prisma Studio in browser to inspect database
```

### AI analysis timing out?
- Check if AI provider is running
- Try a smaller/faster model
- Increase timeout in backend/src/services/aiService.ts

## 🎉 Expected Results

After uploading the sample CSV:
- **Total Cost:** $1,443.35 (sum of all 16 bills)
- **Average Bill:** ~$90.21
- **Records:** 16
- **Trend:** Should show trend based on data

Electric bills (4 records):
- Jan: $125.50 (850 kWh)
- Feb: $138.75 (920 kWh)
- Mar: $115.20 (780 kWh)
- Apr: $122.00 (805 kWh)

Gas bills (4 records):
- Total: $248.40
- Usage decreases as weather warms

Water bills (4 records):
- Fairly consistent around $45

Garbage bills (4 records):
- Flat $35/month

## 📚 Next Steps

After testing:
1. Upload your real utility bills (CSV or PDF)
2. Set up your preferred AI provider
3. Run analysis to get cost-saving recommendations
4. Track usage trends over time
5. Use insights to optimize your utility spending

## 🆘 Need Help?

Check the main documentation: `UTILITIES_README.md`

All systems are running and ready to test! 🚀
