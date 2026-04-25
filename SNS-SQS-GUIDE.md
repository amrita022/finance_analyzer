# SNS + SQS Monthly Notifications - Quick Start Guide

## 📦 Files Created

### Backend Functions
- `backend/functions/expenses/sendMonthlyNotification.js` - Main Lambda function (triggered monthly)
- `backend/functions/user/subscribeNotifications.js` - API endpoint to subscribe users
- `backend/functions/user/unsubscribeNotifications.js` - API endpoint to unsubscribe users

### Utilities
- `backend/utils/snsClient.js` - SNS client configuration
- `backend/utils/sqsClient.js` - SQS client configuration

### Configuration & Setup
- `aws-setup.sh` - Automated AWS setup script
- `AWS-SETUP.md` - Detailed setup documentation
- `trust-policy.json` - Lambda IAM trust policy
- `lambda-policy.json` - Lambda IAM permissions policy
- `aws-config.env` - Generated after running setup (contains ARNs and URLs)

## 🚀 Getting Started (3 Steps)

### Step 1: Make the setup script executable and run it
```bash
chmod +x aws-setup.sh
./aws-setup.sh
```

**The script will:**
- Create IAM role with DynamoDB, SNS, SQS permissions
- Create SNS Topic for email notifications
- Create SQS Queue for over-budget alerts
- Create EventBridge rule (runs 1st of each month at 9 AM UTC)
- Ask for your email and set up subscription
- Save everything to `aws-config.env`

✅ Check your email for SNS confirmation (may take a few seconds)

### Step 2: Install SNS/SQS dependencies
```bash
cd backend
npm install
```

### Step 3: Deploy Lambda Functions
After AWS setup, you need to deploy the Lambda functions. You can use AWS Lambda console or CLI:

```bash
# Example: Deploy sendMonthlyNotification
cd backend/functions/expenses
zip -r sendMonthlyNotification.zip sendMonthlyNotification.js ../../utils/

aws lambda create-function \
  --function-name sendMonthlyNotification \
  --runtime nodejs18.x \
  --role $(cat ../../../aws-config.env | grep LAMBDA_ROLE_ARN | cut -d'=' -f2) \
  --handler sendMonthlyNotification.handler \
  --zip-file fileb://sendMonthlyNotification.zip \
  --environment "Variables={SNS_TOPIC_ARN=$(cat ../../../aws-config.env | grep SNS_TOPIC_ARN | cut -d'=' -f2),SQS_QUEUE_URL=$(cat ../../../aws-config.env | grep SQS_QUEUE_URL | cut -d'=' -f2)}" \
  --timeout 60 \
  --memory-size 256 \
  --region ap-south-1
```

## 📊 How It Works

### Monthly Notification Flow
```
1st of each month at 9 AM UTC
    ↓
EventBridge triggers Lambda
    ↓
Lambda fetches user expenses & budgets from DynamoDB
    ↓
Calculates total spent and category breakdown
    ↓
Sends email via SNS
    ↓
User receives email with spending summary
```

### If User is Over Budget
```
sendMonthlyNotification Lambda
    ↓
Detects over-budget categories
    ↓
Sends message to SQS Queue
    ↓
Optional: SMS alert or webhook processing
```

## 🔧 API Endpoints

### Subscribe User to Email Notifications
```bash
curl -X POST http://localhost:3000/api/user/subscribe-notifications \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

### Unsubscribe User
```bash
curl -X POST http://localhost:3000/api/user/unsubscribe-notifications \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🧪 Testing

### Test SNS (send test email)
```bash
# Get values from aws-config.env
SNS_TOPIC_ARN=$(cat aws-config.env | grep SNS_TOPIC_ARN | cut -d'=' -f2)

aws sns publish \
  --topic-arn $SNS_TOPIC_ARN \
  --subject "Test: Monthly Spending Summary" \
  --message "This is a test notification!" \
  --region ap-south-1
```

### Test Lambda Function
```bash
aws lambda invoke \
  --function-name sendMonthlyNotification \
  --region ap-south-1 \
  response.json && cat response.json
```

### View Lambda Logs
```bash
aws logs tail /aws/lambda/sendMonthlyNotification --follow --region ap-south-1
```

## 📧 Sample Email Users Receive

```
Subject: Your Monthly Spending Summary for April 2026

Hi John,

Here's your spending summary for April 2026:

TOTAL SPENT: Rs. 15,250.00

CATEGORY BREAKDOWN:
Food:
  Spent: Rs. 3,500.00
  Budget: Rs. 3,000.00
  Usage: 116.7% ⚠️ OVER BUDGET

Travel:
  Spent: Rs. 2,100.00
  Budget: Rs. 2,500.00
  Usage: 84.0% ✓

(More categories...)

RECOMMENDATIONS:
- Review your spending patterns to stay within budget
- Categories in red are over their monthly limit
- Consider adjusting budgets for next month

Keep tracking your expenses and stay financially healthy!
```

## 🐛 Troubleshooting

### Didn't receive confirmation email?
- Check spam/promotions folder
- Run SNS test above
- Check email address in aws-config.env

### Lambda not found after deploy?
- Verify function name: `aws lambda list-functions --region ap-south-1`
- Check IAM role has correct permissions: `aws iam get-role-policy --role-name FinanceAI-Lambda-Role --policy-name DynamoDBAccess`

### Can't find aws-config.env?
- Check it was created: `ls -la aws-config.env`
- Re-run the setup script if missing

### EventBridge rule not triggering?
- Check rule is enabled: `aws events describe-rule --name finance-ai-monthly-notification --region ap-south-1`
- Check targets: `aws events list-targets-by-rule --rule finance-ai-monthly-notification --region ap-south-1`

## 💰 Cost Breakdown

| Service | Est. Cost | Notes |
|---------|-----------|-------|
| SNS | <$5/month | First 1000 requests free |
| SQS | <$1/month | First 1M requests free |
| Lambda | Free | Free tier covers 1M invocations |
| **Total** | **~$0-5** | For typical user base |

## 📝 Next Steps

1. ✅ Run `./aws-setup.sh`
2. ✅ Confirm email subscription
3. ✅ Install dependencies: `cd backend && npm install`
4. ✅ Deploy Lambda functions via AWS console or CLI
5. ✅ Add subscription UI to frontend (optional but recommended)
6. ✅ Test the notification flow
7. ✅ Monitor CloudWatch logs after first notification

## 🎉 You're All Set!

Your SNS + SQS notification system is ready. Every month on the 1st at 9 AM UTC, users who subscribed will receive their spending summary via email.

**Pro Tip:** You can test by temporarily changing EventBridge cron to `cron(*/5 * * * ? *)` to trigger every 5 minutes (don't forget to change back!)

---

Questions? Check the detailed docs in AWS-SETUP.md or AWS documentation.
