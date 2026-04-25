# 📊 Student Personal Finance Analyzer

An AI-powered cloud-native web application that helps Indian college students track, categorize, and analyze their daily expenses. Features **real-time budget alerts via email**, AI-powered insights, and a fully serverless AWS architecture.

**Status:** ✅ Production Ready | 📧 Email Alerts Active | 🤖 AI Categorization Running

---

## 🎯 Key Features

✅ **Real-Time Budget Alerts** - Get instant email when you're close to budget
✅ **AI Expense Categorization** - Auto-categorize expenses (Food, Travel, Shopping, etc.)
✅ **Smart Dashboard** - Pie charts, bar charts, spending trends
✅ **Budget Planner** - Set categories limits with visual progress bars
✅ **Monthly Insights** - AI-powered personalized saving tips
✅ **Dark/Light Theme** - Beautiful UI with smooth animations
✅ **Fully Serverless** - Cost-effective AWS architecture
✅ **Zero Auth Headaches** - AWS Cognito + JWT tokens built-in

---

## 🚀 Quick Start

### Prerequisites
- AWS Account (free tier available)
- AWS CLI installed and configured
- Node.js 18+
- npm or yarn

### 1. Clone & Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5174`

### 2. Setup Real-Time Budget Alerts
```bash
cd ~/Desktop/student-finance-analyzer
chmod +x deploy-all.sh
./deploy-all.sh
```

This script will:
- Create SNS Topic for email alerts
- Create IAM role with DynamoDB + SNS permissions
- Ask for your email to subscribe
- Deploy Lambda functions
- Send test email

**When prompted, enter your email address** ✉️

### 3. Test It Out

1. Open app at `http://localhost:5174`
2. Sign up or log in
3. Set a budget (e.g., Food: Rs. 5,000/month)
4. Add an expense in that category (e.g., Rs. 4,200)
5. **Check your email for budget alert!** 📧

---

## 📧 How Budget Alerts Work

```
User adds expense
    ↓
Backend checks budget for that category
    ↓
Calculates: Already spent + New expense = ?% of budget
    ↓
IF >= 80% of budget → Send email alert
    ↓
User receives alert with:
   • Category name
   • Amount spent
   • Budget limit
   • % Used
   • Remaining amount
```

### Alert Triggers
| Condition | Alert |
|-----------|-------|
| Brings total to 80-99% of budget | ⚠️ Warning Email |
| Brings total to 100%+ of budget | 🚨 Over Budget Email |
| User disabled notifications | ❌ No alert |
| No budget set for category | ❌ No alert |

---

## 🏗️ Architecture

### Frontend Stack
- **React 19** - UI framework
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **Framer Motion** - Smooth animations
- **AWS Amplify** - Authentication

### Backend (Serverless)
- **AWS Lambda** - Node.js CRUD functions
- **AWS DynamoDB** - NoSQL database
- **AWS API Gateway** - REST API
- **AWS SNS** - Email notifications
- **AWS IAM** - Access control

### AI Service
- **AWS Lambda** - Python functions
- **OpenRouter API** - LLM for categorization & insights

### Infrastructure
- **AWS Cognito** - User authentication
- **AWS S3** - Static website hosting
- **AWS CloudWatch** - Logs & monitoring

---

## 📁 Project Structure

```
student-finance-analyzer/
├── frontend/                          # React app
│   ├── src/
│   │   ├── pages/                     # Page components
│   │   │   ├── Dashboard.jsx          # Main dashboard
│   │   │   ├── AddExpense.jsx         # Add expense form
│   │   │   ├── ExpenseHistory.jsx     # View all expenses
│   │   │   ├── BudgetPlanner.jsx      # Set budgets
│   │   │   ├── Insights.jsx           # AI insights
│   │   │   └── Profile.jsx            # User settings
│   │   ├── components/
│   │   │   ├── AppSidebar.jsx         # Navigation
│   │   │   ├── NotificationPreferences.jsx  # Email subscription UI
│   │   │   └── Others...
│   │   ├── context/                   # Auth & Theme
│   │   ├── services/                  # API calls
│   │   └── utils/
│   └── package.json
│
├── backend/                           # Lambda functions
│   ├── functions/
│   │   ├── expenses/
│   │   │   ├── createExpense.js       # ✨ Checks budgets & sends alerts
│   │   │   ├── getExpenses.js
│   │   │   ├── updateExpense.js
│   │   │   └── deleteExpense.js
│   │   ├── budget/
│   │   │   ├── getBudget.js
│   │   │   └── setBudget.js
│   │   └── user/
│   │       ├── subscribeNotifications.js  # ✨ New - opt in for emails
│   │       ├── unsubscribeNotifications.js # ✨ New - opt out
│   │       ├── getProfile.js
│   │       └── updateProfile.js
│   ├── utils/
│   │   ├── dynamoClient.js
│   │   ├── snsClient.js               # ✨ SNS for emails
│   │   ├── sqsClient.js
│   │   └── response.js
│   └── package.json
│
├── ai-service/                        # AI Lambda functions
│   └── functions/
│       ├── categorize.py              # Auto-categorize expenses
│       └── insights.py                # Generate tips
│
├── Setup & Documentation
├── setup-real-time-alerts.sh          # ⚡ Run this first
├── deploy-all.sh                      # ⚡ Deploy everything
├── REAL-TIME-ALERTS.md                # Complete guide
├── AWS-SETUP.md                       # AWS setup details
└── README.md                          # This file
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| **Expenses** | | |
| GET | `/expenses` | Get all expenses |
| POST | `/expenses` | Create expense (triggers budget check + SNS) |
| PUT | `/expenses/{id}` | Update expense |
| DELETE | `/expenses/{id}` | Delete expense |
| **Budget** | | |
| GET | `/budget` | Get all budgets |
| POST | `/budget` | Set category budget |
| **User** | | |
| GET | `/user` | Get profile |
| PUT | `/user` | Update profile |
| POST | `/user/subscribe-notifications` | ✨ Subscribe to emails |
| POST | `/user/unsubscribe-notifications` | ✨ Unsubscribe from emails |
| **AI** | | |
| POST | `/categorize` | AI categorize expense |
| POST | `/insights` | Get AI insights |

---

## 💾 Database Schema (DynamoDB)

### expenses table
```
PK: userId (String)
SK: expenseId (String)
- amount (Number)
- description (String)
- category (String)
- date (String)
- createdAt (String)
```

### budgets table
```
PK: userId (String)
SK: category (String)
- monthlyLimit (Number)
- carryForward (Boolean)
```

### users table
```
PK: userId (String)
- name (String)
- email (String)              # ✨ For notifications
- college (String)
- monthlyIncome (Number)
- notificationsEnabled (Boolean)  # ✨ User preference
- currency (String)
```

---

## ⚙️ Environment Variables

### Frontend (.env)
```
VITE_API_URL=https://your-api-gateway-url.execute-api.ap-south-1.amazonaws.com/prod
VITE_COGNITO_REGION=ap-south-1
VITE_COGNITO_USER_POOL_ID=ap-south-1_xxxxx
VITE_COGNITO_CLIENT_ID=xxxxx
```

### Backend (Lambda environment)
```
SNS_TOPIC_ARN=arn:aws:sns:ap-south-1:xxxxx:finance-ai-budget-alerts
```

---

## 🧪 Testing

### Test SNS Notification
```bash
SNS_ARN=$(cat real-time-alerts.env | grep SNS_TOPIC_ARN | cut -d'=' -f2)
aws sns publish \
  --topic-arn $SNS_ARN \
  --subject "Test: Budget Alert" \
  --message "Testing SNS setup!" \
  --region ap-south-1
```

### Test API Endpoint
```bash
# Create expense (will trigger budget check)
curl -X POST http://localhost:3000/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500,
    "description": "Lunch",
    "category": "Food",
    "date": "2026-04-22"
  }'
```

### Check Lambda Logs
```bash
aws logs tail /aws/lambda/createExpense --follow --region ap-south-1
```

---

## 📊 Pages & Features

### 📈 Dashboard
- Overview of monthly spending
- Total spent vs budget
- Category breakdown pie chart
- Last 6 months trend chart
- Recent expenses list
- 30-day spending projection

### ➕ Add Expense
- **Quick form** with amount, description, date
- **AI categorization** - auto-detect category from description
- **Budget warnings** - shows if near/over budget
- **Email notifications** - if subscribed

### 📃 Expense History
- View all expenses with filters
- Filter by category, date range
- Search by description
- Add/edit/delete expenses
- Export data (future feature)

### 💰 Budget Planner
- Set monthly budget per category
- Visualize spending vs limit
- Progress bars with color coding
- Carry-forward unspent balance
- Warning indicators

### 🎯 Insights
- AI-powered monthly tips
- Spending patterns analysis
- Personalized recommendations
- Weekly/monthly trends
- Category performance

### ⚙️ Profile & Settings
- Update name, college, monthly income
- **Email subscription toggle** ✨
- Dark/light theme
- Notification preferences
- Account info

---

## 🚀 Deployment

### Deploy Frontend
```bash
cd frontend
npm run build
aws s3 sync dist/ s3://your-bucket-name
```

### Deploy Backend
```bash
cd backend

# Each function
cd functions/expenses
zip -r createExpense.zip createExpense.js ../../utils/
aws lambda update-function-code \
  --function-name createExpense \
  --zip-file fileb://createExpense.zip \
  --region ap-south-1
```

---

## 💰 Cost Breakdown

| Service | Monthly Cost | Notes |
|---------|-------------|-------|
| Lambda | Free | 1M free invocations |
| DynamoDB | Free | 25GB free tier |
| API Gateway | ~$3-5 | Pay per million requests |
| SNS (Emails) | Free-$5 | ~$0.50 per 1000 emails |
| S3 (Hosting) | ~$1 | 5GB free, then $0.023/GB |
| **Total** | **~$5-10** | For typical student usage |

---

## 🐛 Troubleshooting

### Not receiving emails?
- ✅ Confirm SNS subscription (check inbox)
- ✅ Check budget is set for category
- ✅ Verify notificationsEnabled = true in users table
- ✅ Check email in expense > 80% of budget

### Budget alerts not triggering?
- Check if budget exists for category
- Verify user has notifications enabled
- Check CloudWatch logs: `aws logs tail /aws/lambda/createExpense --follow`

### Frontend not connecting to API?
- Verify API Gateway URL in .env
- Check Cognito credentials
- Test token: Check browser DevTools → Application → LocalStorage

### Lambda function errors?
```bash
aws logs tail /aws/lambda/createExpense --follow --region ap-south-1
```

---

## 📚 Documentation

- **REAL-TIME-ALERTS.md** - Complete budget alerts setup guide
- **AWS-SETUP.md** - AWS infrastructure details
- **SNS-SQS-GUIDE.md** - SNS/SQS configuration (monthly summaries)

---

## 🤝 Contributing

1. Fork the repo
2. Create feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Submit pull request

---

## 📄 License

MIT License - feel free to use for personal/commercial projects

---

## 👨‍💻 Author

Created for Indian college students to manage finances effectively.

---

## 🎉 Ready to Use!

```bash
# Everything automated
chmod +x deploy-all.sh && ./deploy-all.sh
```

**Then:**
1. ✅ Confirm email subscription
2. ✅ Start frontend: `npm run dev`
3. ✅ Add expense → Get email alert!

**Questions?** Check the detailed docs or AWS CloudWatch logs 📝

---

**Made with ❤️ for student finances**
