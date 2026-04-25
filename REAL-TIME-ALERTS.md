# Real-Time Budget Alerts - Setup Guide

## 🎯 What This Does

Users get **instant email alerts** when they add an expense that brings them close to or over budget:

```
User adds Rs. 5,000 food expense
    ↓
System checks Food budget (Rs. 5,000/month)
    ↓
Calculates: Already spent Rs. 4,200 + New Rs. 5,000 = Rs. 9,200
    ↓
That's 184% of budget! 
    ↓
User gets email: "🚨 ALERT: Food Budget Exceeded!"
```

## ⚡ Quick Setup (1 minute)

```bash
chmod +x setup-real-time-alerts.sh
./setup-real-time-alerts.sh
```

**The script will:**
1. ✓ Create IAM role (DynamoDB + SNS permissions)
2. ✓ Create SNS Topic
3. ✓ Ask for your email
4. ✓ Set up email subscription
5. ✓ Save config to `real-time-alerts.env`

✅ **Confirm email subscription when you receive the email**

## 🔧 Manual Setup

### 1. Create SNS Topic
```bash
aws sns create-topic \
  --name finance-ai-budget-alerts \
  --region ap-south-1
```

### 2. Subscribe to Email Alerts
```bash
aws sns subscribe \
  --topic-arn arn:aws:sns:ap-south-1:YOUR_ACCOUNT_ID:finance-ai-budget-alerts \
  --protocol email \
  --notification-endpoint your-email@example.com \
  --region ap-south-1
```

### 3. Create IAM Role with Permissions
```bash
# Create role
aws iam create-role \
  --role-name FinanceAI-Lambda-Role \
  --assume-role-policy-document file://trust-policy.json

# Attach basic Lambda permissions
aws iam attach-role-policy \
  --role-name FinanceAI-Lambda-Role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

# Attach DynamoDB + SNS permissions
aws iam put-role-policy \
  --role-name FinanceAI-Lambda-Role \
  --policy-name DynamoDBAndSNSAccess \
  --policy-document file://lambda-policy.json
```

## 📧 Sample Alert Emails

### Warning Alert (80% budget)
```
Subject: ⚠️ WARNING: Food Budget at 82%

Hi John,

You just added an expense of Rs. 500.00 to your Food spending.

📊 Food Category Status:
   Total Spent: Rs. 4,100.00
   Budget Limit: Rs. 5,000.00
   Usage: 82.0%
   Remaining: Rs. 900.00

⚠️ Only Rs. 900.00 remaining in your Food budget this month.

💡 Consider:
- Reviewing your spending in this category
- Adjusting your budget for next month
- Setting spending limits to stay on track

Stay financially aware!
```

### Over Budget Alert
```
Subject: 🚨 ALERT: Travel Budget Exceeded!

Hi John,

You just added an expense of Rs. 200.00 to your Travel spending.

📊 Travel Category Status:
   Total Spent: Rs. 2,750.00
   Budget Limit: Rs. 2,500.00
   Usage: 110.0%
   Remaining: Rs. -250.00

❌ You have EXCEEDED your Travel budget by Rs. 250.00!

💡 Consider:
- Reviewing your spending in this category
- Adjusting your budget for next month
- Setting spending limits to stay on track

Stay financially aware!
```

## 🚀 Deployment

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Deploy Updated createExpense Function
```bash
cd functions/expenses

# Create zip with updated code + utils
zip -r createExpense.zip createExpense.js ../../utils/

# Deploy to Lambda
aws lambda update-function-code \
  --function-name createExpense \
  --zip-file fileb://createExpense.zip \
  --region ap-south-1

# Set environment variable
aws lambda update-function-configuration \
  --function-name createExpense \
  --environment "Variables={SNS_TOPIC_ARN=$(cat ../../../real-time-alerts.env | grep SNS_TOPIC_ARN | cut -d'=' -f2)}" \
  --region ap-south-1
```

### Step 3: Deploy Subscription Endpoints
```bash
# Subscribe endpoint
cd ../user
zip -r subscribeNotifications.zip subscribeNotifications.js ../../utils/

aws lambda create-function \
  --function-name subscribeNotifications \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT_ID:role/FinanceAI-Lambda-Role \
  --handler subscribeNotifications.handler \
  --zip-file fileb://subscribeNotifications.zip \
  --region ap-south-1

# Unsubscribe endpoint
zip -r unsubscribeNotifications.zip unsubscribeNotifications.js ../../utils/

aws lambda create-function \
  --function-name unsubscribeNotifications \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT_ID:role/FinanceAI-Lambda-Role \
  --handler unsubscribeNotifications.handler \
  --zip-file fileb://unsubscribeNotifications.zip \
  --region ap-south-1
```

## 🧪 Testing

### Test SNS Directly
```bash
SNS_ARN=$(cat real-time-alerts.env | grep SNS_TOPIC_ARN | cut -d'=' -f2)

aws sns publish \
  --topic-arn $SNS_ARN \
  --subject "Test Budget Alert" \
  --message "This is a test email!" \
  --region ap-south-1
```

Check your email!

## ⚙️ How It Works

When user adds an expense:

1. **Save Expense** to DynamoDB
2. **Check Budget**:
   - Get budget limit for category
   - Query all expenses in that category this month
   - Calculate total spent including new expense
3. **Calculate Usage**:
   - `percentage = (total_spent / budget_limit) * 100`
4. **Send Alert if**:
   - `percentage >= 80%` → Warning email
   - `percentage >= 100%` → Over budget email
5. **Continue** - Expense is saved regardless

## 📱 Frontend Integration

The frontend already has the notification components:
- `NotificationPreferences.jsx` - Allow users to subscribe/unsubscribe

Add it to your Profile page:

```jsx
import NotificationPreferences from "../components/NotificationPreferences";

// In Profile component
<NotificationPreferences />
```

## 🎯 Budget Alert Thresholds

| Usage | Alert | Action |
|-------|-------|--------|
| 0-79% | None | ✓ Good |
| 80-99% | ⚠️ Warning | User reviews spending |
| 100%+ | 🚨 Over Budget | User gets critical alert |

## 💰 Cost Estimation

- **SNS**: ~$0.50 per 1,000 emails (free tier: 1,000/month)
- **Lambda**: Free (within free tier)
- **DynamoDB**: Already in use

**Estimated cost: FREE to $2/month**

## 🔔 When Alerts Stop Being Sent

Users won't get spammed - alerts only send when:
- ✓ They add a new expense
- ✓ That brings them >= 80% to budget
- ✓ They've enabled notifications
- ✓ They have a budget set for that category

## 🆘 Troubleshooting

### Not getting emails?
- Check spam folder
- Confirm SNS subscription (check email)
- Verify email in DynamoDB: `aws dynamodb get-item --table-name users --key '{"userId":{"S":"USER_ID"}}' --region ap-south-1`

### Lambda failing?
- Check CloudWatch logs: `aws logs tail /aws/lambda/createExpense --follow --region ap-south-1`
- Verify SNS_TOPIC_ARN environment variable is set

### Budget alerts not triggering?
- Check if budget exists: `aws dynamodb query --table-name budgets --key-condition-expression "userId = :uid" --expression-attribute-values '{":uid":{"S":"USER_ID"}}' --region ap-south-1`
- Verify notificationsEnabled = true in user profile

## 📝 Next Steps

1. ✅ Run `./setup-real-time-alerts.sh`
2. ✅ Confirm email subscription
3. ✅ Install backend deps: `npm install`
4. ✅ Deploy Lambda functions
5. ✅ Test by adding an expense in the app
6. ✅ Check email for budget alert

## 🎉 You're Done!

Real-time budget alerts are live. Every time a user gets close to their budget, they'll get an instant email notification!
