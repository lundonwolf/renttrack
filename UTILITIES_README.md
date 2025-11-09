# Utilities Feature

AI-powered utility tracking and analysis for RentTracker.

## Features

- 📊 Track multiple utility types: Electric, Gas, Water/Sewer, Garbage
- 📁 Import data from CSV and PDF files
- 🤖 AI-powered analysis using LM Studio, Ollama, or OpenAI
- 📈 Automatic trend detection and cost insights
- 💡 Get personalized recommendations to lower costs

## Setup

### 1. Environment Variables

Add the following to your `.env` file in the `backend` directory:

```bash
# AI Services Configuration (Optional - at least one provider needed for analysis)

# LM Studio (local) - Default: http://host.docker.internal:1234/v1
LM_STUDIO_URL=http://host.docker.internal:1234/v1

# Ollama (local) - Default: http://host.docker.internal:11434
OLLAMA_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama2

# OpenAI (cloud)
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-4
```

### 2. AI Provider Setup

#### LM Studio (Local)
1. Download from https://lmstudio.ai/
2. Install and start LM Studio
3. Load a model (recommended: Llama 2, Mistral, or similar)
4. Start the local server on port 1234
5. No environment variables needed (uses defaults)

#### Ollama (Local)
1. Download from https://ollama.ai/
2. Install and start Ollama
3. Pull a model: `ollama pull llama2`
4. Set environment variables:
   - `OLLAMA_URL=http://host.docker.internal:11434`
   - `OLLAMA_MODEL=llama2`

#### OpenAI (Cloud)
1. Get API key from https://platform.openai.com/
2. Set environment variables:
   - `OPENAI_API_KEY=sk-your-api-key-here`
   - `OPENAI_MODEL=gpt-4` (or gpt-3.5-turbo)

### 3. Rebuild Backend Container

```bash
cd backend
docker-compose up -d --build backend
```

## API Endpoints

### Utilities CRUD

- `GET /api/utilities` - List all utilities (supports filtering)
- `GET /api/utilities/:id` - Get a single utility
- `POST /api/utilities` - Create a new utility record
- `PUT /api/utilities/:id` - Update a utility record
- `DELETE /api/utilities/:id` - Delete a utility record
- `GET /api/utilities/stats` - Get statistics (cost trends, averages, etc.)

### File Upload

- `POST /api/utilities/upload` - Upload and parse CSV or PDF utility bill

**CSV Format:**
```csv
Date,Type,Provider,Account,Usage,Unit,Cost,Notes
2024-01-15,ELECTRIC,PG&E,12345,850,kWh,125.50,January bill
2024-02-15,GAS,SoCalGas,67890,45,therms,68.20,February bill
```

**PDF Upload:**
- Automatically extracts cost, usage, dates, provider, and account number
- Must specify utility type in request body: `{ "type": "ELECTRIC" }`

### AI Analysis

- `POST /api/utilities/analyze` - Analyze utilities and get AI insights

**Request:**
```json
{
  "type": "ELECTRIC",
  "provider": "lmstudio"  // Optional: "lmstudio", "ollama", or "openai"
}
```

**Response:**
```json
{
  "provider": "lmstudio",
  "analysis": "Your electricity usage shows a 15% increase compared to last month...",
  "insights": [
    "Peak usage occurs during evening hours",
    "Cost per kWh is above the regional average"
  ],
  "recommendations": [
    "Consider adjusting thermostat settings during peak hours",
    "Investigate energy-efficient appliance upgrades"
  ]
}
```

## File Parsing

### CSV Parser

The CSV parser is flexible and supports various column naming conventions:
- Date fields: `Date`, `date`, `billing_date`, `billingdate`
- Type fields: `Type`, `type`, `utility_type`, `utilitytype`
- Cost fields: `Cost`, `cost`, `amount`, `total`
- Usage fields: `Usage`, `usage`, `consumption`
- Unit fields: `Unit`, `unit`, `usage_unit`, `usageunit`

### PDF Parser

The PDF parser uses text extraction and regex patterns to identify:
- **Costs:** Finds dollar amounts ($123.45) and selects the largest (usually the total)
- **Dates:** Extracts dates in various formats (MM/DD/YYYY, Month DD, YYYY, etc.)
- **Usage:**
  - Electric: kWh
  - Gas: therms, ccf, cubic feet
  - Water/Sewer: gallons, cubic feet
- **Provider:** Looks for company names with "Electric", "Gas", "Water", "Utility", "Power", or "Energy"
- **Account Number:** Searches for "Account Number:" or "Account #:"

## AI Analysis Details

### Provider Fallback

The system automatically falls back to alternative providers if one is unavailable:
1. Try specified provider (or LM Studio if none specified)
2. If fails, try Ollama
3. If fails, try LM Studio
4. If all fail, return error

### Analysis Prompt

The AI receives utility data in this format:
```json
{
  "utilityType": "ELECTRIC",
  "data": [
    {
      "date": "2024-01-01",
      "usage": 850,
      "usageUnit": "kWh",
      "cost": 125.50
    }
  ]
}
```

The AI is asked to return structured JSON with:
- **analysis:** Overall assessment of usage patterns and costs
- **insights:** Array of specific observations
- **recommendations:** Array of actionable suggestions to reduce costs

## Database Schema

```prisma
model Utility {
  id                  String      @id @default(uuid())
  type                UtilityType
  provider            String?
  accountNumber       String?
  billingPeriodStart  DateTime
  billingPeriodEnd    DateTime
  usage               Decimal?
  usageUnit           String?
  cost                Decimal
  notes               String?
  rawData             String?     @db.Text
  aiAnalysis          String?     @db.Text
  fileName            String?
  createdAt           DateTime    @default(now())
  updatedAt           DateTime    @updatedAt

  @@index([type])
  @@index([billingPeriodStart])
}

enum UtilityType {
  ELECTRIC
  GAS
  WATER_SEWER
  GARBAGE
}
```

## Statistics Calculations

The `/api/utilities/stats` endpoint provides:
- **totalRecords:** Number of utility bills tracked
- **totalCost:** Sum of all costs
- **avgCost:** Average cost per bill
- **minCost:** Lowest bill amount
- **maxCost:** Highest bill amount
- **trend:** "increasing", "decreasing", or "stable" (linear regression)
- **firstBillingDate:** Oldest bill date
- **lastBillingDate:** Most recent bill date

## Next Steps

- [ ] Create frontend Utilities page
- [ ] Add file upload UI with drag-and-drop
- [ ] Add data visualization charts (cost trends, usage patterns)
- [ ] Display AI insights in a dedicated panel
- [ ] Add to main navigation menu
- [ ] Test with real utility bills

## Testing

### Manual Testing

1. **Upload CSV file:**
   ```bash
   curl -X POST http://localhost:5001/api/utilities/upload \
     -F "file=@utilities.csv"
   ```

2. **Upload PDF file:**
   ```bash
   curl -X POST http://localhost:5001/api/utilities/upload \
     -F "file=@electric_bill.pdf" \
     -F "type=ELECTRIC"
   ```

3. **Get all utilities:**
   ```bash
   curl http://localhost:5001/api/utilities
   ```

4. **Get statistics:**
   ```bash
   curl http://localhost:5001/api/utilities/stats?type=ELECTRIC
   ```

5. **Analyze utilities:**
   ```bash
   curl -X POST http://localhost:5001/api/utilities/analyze \
     -H "Content-Type: application/json" \
     -d '{"type": "ELECTRIC", "provider": "lmstudio"}'
   ```

## Architecture

```
┌─────────────┐
│   Frontend  │
│  (React)    │
└──────┬──────┘
       │
       ↓
┌─────────────┐
│   Backend   │
│  (Express)  │
└──────┬──────┘
       │
       ├───────────────────┐
       │                   │
       ↓                   ↓
┌─────────────┐    ┌──────────────┐
│  PostgreSQL │    │  AI Services │
│  (Prisma)   │    │              │
└─────────────┘    │  - LM Studio │
                   │  - Ollama    │
                   │  - OpenAI    │
                   └──────────────┘
```

## Dependencies

Backend packages added:
- `multer` - File upload handling
- `pdf-parse` - PDF text extraction
- `csv-parse` - CSV parsing
- `axios` - HTTP client for AI APIs
- `openai` - OpenAI SDK
- `@types/multer` - TypeScript types
- `@types/pdf-parse` - TypeScript types
