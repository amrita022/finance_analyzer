# AWS SNS & SQS Setup for Monthly Notifications

## Overview
This sets up AWS SNS (Simple Notification Service) and SQS (Simple Queue Service) to send monthly spending summaries to users.

**Architecture:**
```
EventBridge (1st of month, 9 AM) 
    ↓
Lambda: sendMonthlyNotification
    ↓
Query DynamoDB (expenses, budgets, users)
    ↓
SNS Topic (Email notifications)
    ↓
User Email
```

Plus, if user is over budget:
```
SQS Queue (for SMS alerts or other processing)
```

## Prerequisites
- AWS CLI installed and configured
- IAM permissions to create Lambda, SNS, SQS, EventBridge, IAM roles
- AWS Account with ap-south-1 region

## Quick Setup

### Option 1: Automated Setup (Recommended)
```bash
chmod +x aws-setup.sh
./aws-setup.sh
```

This script will:
1. ✓ Create IAM role with required permissions
2. ✓ Create SNS Topic
3. ✓ Create SQS Queue
4. ✓ Set up email subscription
5. ✓ Create EventBridge rule (triggers on 1st of month at 9 AM UTC)
6. ✓ Save configuration to `aws-config.env`

### Option 2: Manual Setup

#### 1. Create IAM Role
```bash
aws iam create-role \
  --role-name FinanceAI-Lambda-Role \
  --assume-role-policy-document file://trust-policy.json

# Attach AWSLambdaBasicExecutionRole
aws iam attach-role-policy \
  --role-name FinanceAI-Lambda-Role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

# Attach custom policy for DynamoDB, SNS, SQS
aws iam put-role-policy \
  --role-name FinanceAI-Lambda-Role \
  --policy-name DynamoDBSNSSQSAccess \
  --policy-document file://lambda-policy.json
```

#### 2. Create SNS Topic
```bash
aws sns create-topic \
  --name finance-ai-monthly-notifications \
  --region ap-south-1
```

#### 3. Subscribe to Email Notifications
```bash
aws sns subscribe \
  --topic-arn arn:aws:sns:ap-south-1:YOUR_ACCOUNT_ID:finance-ai-monthly-notifications \
  --protocol email \
  --notification-endpoint your-email@example.com \
  --region ap-south-1
```

#### 4. Create SQS Queue (optional, for over-budget alerts)
```bash
aws sqs create-queue \
  --queue-name finance-ai-over-budget-alerts \
  --region ap-south-1
```

#### 5. Create EventBridge Rule
```bash
aws events put-rule \
  --name finance-ai-monthly-notification \
  --schedule-expression "cron(0 9 1 * ? *)" \
  --state ENABLED \
  --region ap-south-1

# Link Lambda to EventBridge
aws events put-targets \
  --rule finance-ai-monthly-notification \
  --targets "Id"="1","Arn"="arn:aws:lambda:ap-south-1:YOUR_ACCOUNT_ID:function:sendMonthlyNotification","RoleArn"="arn:aws:iam::YOUR_ACCOUNT_ID:role/FinanceAI-Lambda-Role"
```

## Deploy Lambda Functions

### 1. Package sendMonthlyNotification.js
```bash
cd backend/functions/expenses
npm install
zip -r sendMonthlyNotification.zip sendMonthlyNotification.js node_modules/

aws lambda create-function \
  --function-name sendMonthlyNotification \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT_ID:role/FinanceAI-Lambda-Role \
  --handler sendMonthlyNotification.handler \
  --zip-file fileb://sendMonthlyNotification.zip \
  --environment "Variables={SNS_TOPIC_ARN=arn:aws:sns:ap-south-1:YOUR_ACCOUNT_ID:finance-ai-monthly-notifications,SQS_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/YOUR_ACCOUNT_ID/finance-ai-over-budget-alerts}" \
  --region ap-south-1
```

### 2. Update Backend package.json
Add SNS and SQS clients:
```bash
npm install @aws-sdk/client-sns @aws-sdk/client-sqs
```

### 3. Deploy Subscription Endpoints
```bash
# Similar process for subscribeNotifications.js and unsubscribeNotifications.js
```

## API Endpoints

### Subscribe to Monthly Notifications
```bash
POST /api/user/subscribe-notifications
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "Email subscribed successfully"
}
```

### Unsubscribe from Notifications
```bash
POST /api/user/unsubscribe-notifications
```

**Response:**
```json
{
  "message": "Unsubscribed from notifications"
}
```

## Testing

### Test SNS Notification Directly
```bash
aws sns publish \
  --topic-arn arn:aws:sns:ap-south-1:YOUR_ACCOUNT_ID:finance-ai-monthly-notifications \
  --subject "Test Monthly Spending Summary" \
  --message "This is a test notification" \
  --region ap-south-1
```

### Test Lambda Function
```bash
aws lambda invoke \
  --function-name sendMonthlyNotification \
  --region ap-south-1 \
  response.json

cat response.json
```

## Email Notification Content

Users will receive emails like:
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

...

RECOMMENDATIONS:
- Review your spending patterns to stay within budget
- Categories in red are over their monthly limit
- Consider adjusting budgets for next month

Keep tracking your expenses and stay financially healthy!

Best regards,
FinanceAI Team
```

## Cost Estimation

- SNS: $0.50 per million email notifications (~free for small user base)
- SQS: $0.40 per million requests (~free for small user base)
- Lambda: Free tier covers up to 1M invocations/month
- DynamoDB: Already in use

**Estimated monthly cost for <10,000 users: ~$2-5**

## Troubleshooting

### Email not received
- Check spam/promotions folder
- Confirm subscription in AWS SNS console
- Verify email address is subscribed

### Lambda function fails
- Check CloudWatch logs: `aws logs tail /aws/lambda/sendMonthlyNotification --follow`
- Ensure IAM role has DynamoDB, SNS, SQS permissions
- Verify environment variables are set correctly

### EventBridge not triggering
- Verify rule is ENABLED: `aws events describe-rule --name finance-ai-monthly-notification`
- Check Lambda is added as target: `aws events list-targets-by-rule --rule finance-ai-monthly-notification`

## Next Steps

1. ✓ Run `aws-setup.sh` script
2. ✓ Confirm email subscription
3. ✓ Deploy Lambda functions
4. ✓ Add API endpoints to your backend routes
5. ✓ Update frontend to show subscription UI
6. ✓ Test end-to-end flow

Need help? Check AWS documentation or CloudWatch logs for error details.
