# Student Personal Finance Analyzer

An AI-powered cloud-native web application that helps Indian college students track, categorize, and analyze their daily expenses using serverless AWS architecture and AI-powered insights.

---

## Live Demo

**Frontend:** `https://student-finance-app-amrita.s3-website.ap-south-1.amazonaws.com`  
**API:** `https://8qdgn4gksa.execute-api.ap-south-1.amazonaws.com/prod`

---

## What It Does

- Log daily expenses with amount, description, and date
- AI automatically categorizes expenses (Food, Travel, Shopping, Education, Entertainment, Health, Other)
- Dashboard with pie charts and bar charts showing spending patterns
- Monthly AI-powered saving tips personalized for Indian students
- Budget planner with progress bars and 80% overspend alerts
- Dark / Light theme toggle
- Fully serverless — zero cost on AWS Free Tier

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Vite + Tailwind CSS + Recharts |
| Auth | AWS Cognito + AWS Amplify |
| Backend | Node.js on AWS Lambda |
| AI Service | Python on AWS Lambda + OpenRouter API |
| Database | AWS DynamoDB |
| API | AWS API Gateway (REST) |
| Hosting | AWS S3 (Static Website) |
| Animations | Framer Motion |

---

## AWS Architecture

```
React App (S3)
    ↓
API Gateway (REST)
    ↓
AWS Lambda (Node.js) ──→ DynamoDB
    ↓
AWS Lambda (Python) ──→ OpenRouter AI API

AWS Cognito ──→ JWT Token ──→ All Lambda functions
```

---

## AWS Services Used

| Service | Purpose | Free Tier |
|---|---|---|
| Lambda | Node.js CRUD + Python AI functions | 1M req/month forever |
| DynamoDB | NoSQL database | 25GB forever |
| API Gateway | REST API routing | 1M calls/month (12 months) |
| S3 | React frontend hosting | 5GB (12 months) |
| Cognito | User auth + JWT tokens | 50K MAU forever |

---

## Project Structure

```
student-finance-analyzer/
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── Dashboard.jsx
│       │   ├── AddExpense.jsx
│       │   ├── ExpenseHistory.jsx
│       │   ├── Insights.jsx
│       │   ├── BudgetPlanner.jsx
│       │   └── Profile.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Particles.jsx
│       │   └── Footer.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ThemeContext.jsx
│       ├── services/
│       │   ├── authService.js
│       │   ├── expenseService.js
│       │   ├── budgetService.js
│       │   ├── insightService.js
│       │   └── userService.js
│       └── utils/
│           ├── constants.js
│           └── formatCurrency.js
├── backend/
│   ├── functions/
│   │   ├── expenses/
│   │   │   ├── createExpense.js
│   │   │   ├── getExpenses.js
│   │   │   ├── updateExpense.js
│   │   │   └── deleteExpense.js
│   │   ├── budget/
│   │   │   ├── getBudget.js
│   │   │   └── setBudget.js
│   │   └── user/
│   │       ├── getProfile.js
│   │       └── updateProfile.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   └── utils/
│       ├── dynamoClient.js
│       └── response.js
└── ai-service/
    └── functions/
        ├── categorize.py
        └── insights.py
```

---

## API Routes

| Method | Route | Lambda | Description |
|---|---|---|---|
| GET | /expenses | getExpenses | Get all expenses |
| POST | /expenses | createExpense | Add new expense |
| PUT | /expenses/{id} | updateExpense | Edit expense |
| DELETE | /expenses/{id} | deleteExpense | Delete expense |
| GET | /budget | getBudget | Get all budgets |
| POST | /budget | setBudget | Set budget limit |
| GET | /user | getProfile | Get profile |
| PUT | /user | updateProfile | Update profile |
| POST | /categorize | categorizeExpense | AI categorize |
| POST | /insights | generateInsights | AI tips |

---

## Database Schema (DynamoDB)

**expenses table**
- `userId` (Partition Key) — Cognito user ID
- `expenseId` (Sort Key) — UUID
- `amount` — Number in Rs.
- `description` — Text
- `category` — AI-assigned category
- `date` — Date string
- `createdAt` — ISO timestamp

**budgets table**
- `userId` (Partition Key)
- `category` (Sort Key)
- `monthlyLimit` — Number in Rs.
- `carryForward` — Boolean

**users table**
- `userId` (Partition Key)
- `name`, `college`, `monthlyIncome`, `currency`, `notifications`

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- Python 3.11+
- AWS CLI configured
- AWS account (Free Tier)

### 1. Clone and install

```bash
git clone <your-repo>
cd student-finance-analyzer/frontend
npm install
```

### 2. Configure AWS Cognito

Update `src/services/authService.js`:
```js
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: "YOUR_USER_POOL_ID",
      userPoolClientId: "YOUR_CLIENT_ID",
    },
  },
});
```

### 3. Configure API URL

Update `src/utils/constants.js`:
```js
export const API_URL = "YOUR_API_GATEWAY_URL";
```

### 4. Run locally

```bash
npm run dev
```

Open `http://localhost:5173`

---

## Deployment

### Deploy frontend to S3

```bash
cd frontend
npm run build
aws s3 sync dist/ s3://your-bucket-name --region ap-south-1
```

### Deploy backend Lambda functions

```bash
cd backend
zip -r functions/expenses/createExpense.zip functions/expenses/createExpense.js utils/ middleware/ node_modules/
aws lambda update-function-code --function-name createExpense --zip-file fileb://functions/expenses/createExpense.zip --region ap-south-1
```

### Deploy AI service

```bash
cd ai-service
zip -j categorize.zip functions/categorize.py
aws lambda update-function-code --function-name categorizeExpense --zip-file fileb://categorize.zip --region ap-south-1
```

---

## Environment Variables

| Lambda | Variable | Value |
|---|---|---|
| categorizeExpense | `OPENROUTER_API_KEY` | Your OpenRouter key |
| generateInsights | `OPENROUTER_API_KEY` | Your OpenRouter key |

---

## App Pages

1. **Landing Page** — Animated hero with particles, sign in / sign up
2. **Dashboard** — Monthly spending overview, pie chart, bar chart, recent transactions
3. **Add Expense** — Form with AI auto-categorization on description blur
4. **Expense History** — Full list with search, category filter, date range filter, delete
5. **Insights** — Weekly trend chart, category breakdown, AI saving tips
6. **Budget Planner** — Set monthly limits per category, progress bars, overspend alerts
7. **Profile** — Name, college, income, dark/light toggle, notification preferences

---

## Expense Categories

`Food` · `Travel` · `Shopping` · `Education` · `Entertainment` · `Health` · `Other`

---

## Cost Estimate

All services run on AWS Free Tier — **Rs. 0 / month** for normal student usage.

---


