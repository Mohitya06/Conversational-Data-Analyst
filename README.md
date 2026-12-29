# Conversational Data Analyst

A full-stack conversational analytics dashboard for banking data. Ask natural-language questions about customers, branches, applications, and transactions — and receive instant analytical answers with charts, tables, and KPI cards.

---

## Problem Statement

Business analysts need to query structured banking datasets without writing SQL or navigating complex BI tools. This application bridges the gap: a conversational interface detects the user's intent, runs pre-vetted SQL queries against a local SQLite database, and renders the results as interactive visualizations.

---

## Features

- **8 supported analytical intents** covering onboarding, transactions, branches, and customer segments
- **Natural-language question input** with rule-based intent detection (no external LLM required)
- **Line charts, bar charts, and pie charts** rendered from live database results
- **KPI cards** surfacing key metrics with each response
- **Data tables** with copy-to-clipboard and CSV export
- **Copy answer** functionality for text responses
- **Suggested questions** to guide exploration
- **Conversation history** within a session
- **Graceful error handling** for unsupported questions and backend failures
- **Security-first design**: allowlisted SQL, parameterized queries, Zod validation

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP client | Axios |
| Backend | Node.js, Express.js, TypeScript |
| Validation | Zod |
| Database | SQLite (better-sqlite3) |
| Testing | Vitest, Supertest, React Testing Library |
| Dev tools | tsx, concurrently, ESLint, Prettier |

---

## Architecture

```mermaid
graph TD
    A[React Frontend] -->|POST /api/chat| B[Express REST API]
    B --> C[Zod Validation]
    C --> D[Intent Detection Engine]
    D --> E[Allowlisted Query Engine]
    E --> F[SQLite Database]
    F --> G[Analytics Response]
    G -->|JSON| A
    A --> H[Tables / KPI Cards / Charts]
```

**Key design decision:** User input only determines *which* SQL template runs — it never enters SQL text. All queries are reviewed and statically defined in the backend.

---

## Project Structure

```
Conversational-Data-Analyst/
│
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/          # ChatWindow, ChatInput, MessageBubble, SuggestedQuestions
│   │   │   ├── dashboard/     # Sidebar, KPICard, KPISection
│   │   │   ├── charts/        # ChartRenderer (line, bar, pie)
│   │   │   ├── tables/        # DataTable (with CSV export)
│   │   │   └── common/        # LoadingIndicator, EmptyState, Toast
│   │   ├── hooks/             # useChat
│   │   ├── services/          # api.ts
│   │   ├── types/             # TypeScript interfaces
│   │   ├── utils/             # export.ts (CSV, clipboard)
│   │   └── App.tsx
│   ├── tests/
│   └── vite.config.ts
│
├── server/                    # Express.js backend
│   ├── src/
│   │   ├── config/            # Environment configuration
│   │   ├── controllers/       # chatController, healthController
│   │   ├── routes/            # API route definitions
│   │   ├── services/          # intentDetection.ts, analyticsService.ts
│   │   ├── middleware/        # errorHandler.ts
│   │   ├── validators/        # chatValidator.ts (Zod)
│   │   ├── database/          # connection.ts, schema.sql, seed.ts
│   │   └── types/             # Shared TypeScript types
│   ├── tests/
│   │   ├── intentDetection.test.ts
│   │   ├── analyticsService.test.ts
│   │   └── api.test.ts
│   └── data/                  # SQLite database (gitignored)
│
├── package.json               # Root monorepo scripts
├── .gitignore
├── .prettierrc
└── README.md
```

---

## Database Schema

```sql
customers        (id, name, segment, email, created_at)
branches         (id, name, city, region)
onboarding_applications  (id, customer_id→, branch_id→, status, application_date)
transactions     (id, customer_id→, amount, transaction_type, transaction_date)
```

**Segments:** Retail, SME, Corporate  
**Statuses:** Approved, Rejected, Pending  
**Transaction types:** Credit, Debit, Transfer

Seed data: 100 customers · 10 branches · 500 applications · 1,000 transactions spanning 18 months.

---

## Supported Analytical Questions

| Intent | Example Question |
|---|---|
| `MONTHLY_ONBOARDING` | Show monthly onboarding applications by customer segment |
| `BRANCH_REJECTIONS` | Which branches have the highest rejection rate? |
| `SEGMENT_COMPARISON` | Compare Retail and SME onboarding volumes |
| `TOP_CUSTOMERS` | Show the top five customers by transaction value |
| `APPLICATION_STATUS` | Compare approved, rejected, and pending applications |
| `MONTHLY_TRANSACTIONS` | Show total transaction value by month |
| `BRANCH_VOLUME` | Which branches processed the most applications? |
| `SEGMENT_VOLUME` | Which customer segment has the highest application volume? |

---

## Query Engine

The intent detection engine (`server/src/services/intentDetection.ts`) uses keyword-matching rules to classify questions. Each rule defines keyword groups; a group matches if **all** its keywords appear in the normalized question.

The analytics service (`server/src/services/analyticsService.ts`) maps each intent to a **static, reviewed SQL template**. User input never enters SQL text — only the choice of template is influenced by intent.

**To add an LLM provider later:** replace the `detectIntent()` function with an LLM-based classifier while keeping the `executeAnalytics()` function and all SQL templates unchanged.

---

## API Endpoints

### `GET /api/health`
Returns server and database status.

### `GET /api/suggestions`
Returns the list of supported example questions.

### `POST /api/chat`

**Request:**
```json
{ "question": "Show monthly onboarding applications by customer segment" }
```

**Success response:**
```json
{
  "success": true,
  "data": {
    "intent": "MONTHLY_ONBOARDING",
    "answer": "Monthly onboarding applications grouped by customer segment...",
    "visualization": { "type": "line", "title": "Monthly Onboarding Applications by Segment" },
    "columns": ["month", "segment", "application_count"],
    "rows": [{ "month": "2024-01", "segment": "Retail", "application_count": 12 }],
    "kpis": [{ "label": "Total Applications", "value": 500, "color": "blue" }]
  }
}
```

**Error response:**
```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "question cannot be empty" }
}
```

---

## Setup Instructions

### Requirements

- Node.js 18+
- npm 9+
- No external database or API keys required

### 1. Clone the repository

```bash
git clone https://github.com/Mohitya06/Conversational-Data-Analyst.git
cd Conversational-Data-Analyst
```

### 2. Install all dependencies

```bash
npm run install:all
```

### 3. Configure environment (optional — defaults work out of the box)

```bash
cp server/.env.example server/.env
# Edit server/.env if you need to change PORT, DATABASE_PATH, or CORS_ORIGIN
```

### 4. Initialize the database and seed data

```bash
npm run seed
```

This creates `server/data/analytics.sqlite` with:
- 100 customers across Retail, SME, Corporate segments
- 10 branches in 5 US cities
- 500 onboarding applications with varied statuses
- 1,000 transactions over 18 months

### 5. Run the application

```bash
npm run dev
```

This starts:
- **Backend:** `http://localhost:3001`
- **Frontend:** `http://localhost:5173`

Open `http://localhost:5173` in your browser.

---

## Running Tests

```bash
# All tests
npm run test

# Backend only
npm run test:server

# Frontend only
npm run test:client
```

---

## Building for Production

```bash
npm run build
```

Outputs:
- `server/dist/` — compiled Node.js server
- `client/dist/` — static frontend bundle

---

## Security Decisions

1. **No user-generated SQL.** All database queries are statically written and reviewed. User input only selects *which* template to run.
2. **Zod validation** on all API inputs with strict type, minimum length, and maximum length checks.
3. **Parameterized statements** for all dynamic query values (limits, date ranges).
4. **Result limits** to prevent large data dumps (e.g., TOP_CUSTOMERS limits to 5).
5. **CORS** restricted to configured origins.
6. **Request body size** limited to 100 KB.
7. **Stack traces** are never exposed in production error responses.
8. **No direct database access from the frontend** — all queries run on the backend only.

---

## Demo Sequence

1. Open `http://localhost:5173`
2. Click: *"Show monthly onboarding applications by customer segment"* → line chart + table
3. Type: *"Which branches have the highest rejection rate?"* → bar chart with rejection %
4. Type: *"Compare Retail and SME onboarding volumes"* → side-by-side bar chart
5. Type: *"Show the top five customers by transaction value"* → ranked bar chart + table
6. Type: *"What is the weather today?"* → graceful unsupported response with suggestions
7. Click **Export CSV** on any table → downloads `*.csv`
8. Click **Copy answer** → clipboard notification

---

## Assumptions

- SQLite is sufficient for a single-node deployment at this data scale.
- The dataset covers the last 18 months for time-series queries.
- Seed data uses fixed dates relative to December 2024 for determinism.
- Branch rejection rates use all-time data (not filtered by date range).

## Known Limitations

- Intent detection is rule-based; ambiguous phrasing may not match.
- No user authentication or multi-tenancy.
- Session history is in-memory only; refresh clears conversations.
- No date-range filtering exposed to the user.

## Future Improvements

- Replace rule-based detection with an LLM classifier (Claude API, etc.).
- Add date-range filter controls in the UI.
- Add PostgreSQL support for production deployments.
- Implement persistent conversation history with a user model.
- Add export formats: Excel, PDF.
- Add more analytical intents (e.g., cohort analysis, churn prediction inputs).

## Productionization Approach

1. Replace SQLite with PostgreSQL behind a connection pool.
2. Deploy backend as a containerized Express service.
3. Serve frontend via a CDN.
4. Add authentication (JWT or OAuth).
5. Replace intent detection with a Claude API call using a system prompt.
6. Add structured logging (Winston/Pino), APM, and health-check alerting.

---

## AI Tools Disclosure

This project was developed with AI assistance (Claude Code). The following elements involved AI-assisted development:

- **Code generation:** Component structure, SQL templates, test scaffolding.
- **Architectural decisions:** Monorepo layout, security-first query engine design, intent detection approach — reviewed and validated by the developer.
- **Security decisions:** Allowlisted SQL, Zod validation — deliberately chosen, not generated blindly.
- **Testing:** Test cases were designed to cover real failure modes, not just happy paths.
- **All code was reviewed** for correctness, security, and alignment with requirements before commit.
