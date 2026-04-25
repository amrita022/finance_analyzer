#!/bin/bash
# Complete Real-Time Budget Alerts Setup
# Run this script to set everything up in one go

set -e  # Exit on error

REGION="ap-south-1"

echo "🚀 Starting Real-Time Budget Alerts Setup..."
echo ""

# Step 1: Run the AWS setup
echo "📋 Step 1: Setting up AWS Resources (SNS, IAM, etc)..."
chmod +x setup-real-time-alerts.sh
./setup-real-time-alerts.sh

# Check if setup was successful
if [ ! -f "real-time-alerts.env" ]; then
  echo "❌ Setup failed - aws-config.env not created"
  exit 1
fi

echo "✅ AWS resources created"
echo ""

# Step 2: Install backend dependencies
echo "📋 Step 2: Installing backend dependencies..."
cd backend
npm install > /dev/null 2>&1
cd ..
echo "✅ Dependencies installed"
echo ""

# Step 3: Deploy Lambda functions
echo "📋 Step 3: Deploying Lambda Functions..."

# Get config values
SNS_ARN=$(cat real-time-alerts.env | grep SNS_TOPIC_ARN | cut -d'=' -f2)
ROLE_ARN=$(cat real-time-alerts.env | grep LAMBDA_ROLE_ARN | cut -d'=' -f2)

# Deploy createExpense function
echo "   - Deploying createExpense..."
cd backend/functions/expenses
zip -q -r createExpense.zip createExpense.js ../../utils/ 2>/dev/null || true

aws lambda update-function-code \
  --function-name createExpense \
  --zip-file fileb://createExpense.zip \
  --region $REGION 2>/dev/null || \
aws lambda create-function \
  --function-name createExpense \
  --runtime nodejs18.x \
  --role $ROLE_ARN \
  --handler createExpense.handler \
  --zip-file fileb://createExpense.zip \
  --region $REGION > /dev/null 2>&1

# Set environment variable
aws lambda update-function-configuration \
  --function-name createExpense \
  --environment "Variables={SNS_TOPIC_ARN=$SNS_ARN}" \
  --region $REGION > /dev/null 2>&1

echo "   ✓ createExpense deployed"

# Deploy subscribeNotifications
echo "   - Deploying subscribeNotifications..."
cd ../user
zip -q -r subscribeNotifications.zip subscribeNotifications.js ../../utils/ 2>/dev/null || true

aws lambda create-function \
  --function-name subscribeNotifications \
  --runtime nodejs18.x \
  --role $ROLE_ARN \
  --handler subscribeNotifications.handler \
  --zip-file fileb://subscribeNotifications.zip \
  --region $REGION > /dev/null 2>&1 || \
aws lambda update-function-code \
  --function-name subscribeNotifications \
  --zip-file fileb://subscribeNotifications.zip \
  --region $REGION > /dev/null 2>&1

echo "   ✓ subscribeNotifications deployed"

# Deploy unsubscribeNotifications
echo "   - Deploying unsubscribeNotifications..."
zip -q -r unsubscribeNotifications.zip unsubscribeNotifications.js ../../utils/ 2>/dev/null || true

aws lambda create-function \
  --function-name unsubscribeNotifications \
  --runtime nodejs18.x \
  --role $ROLE_ARN \
  --handler unsubscribeNotifications.handler \
  --zip-file fileb://unsubscribeNotifications.zip \
  --region $REGION > /dev/null 2>&1 || \
aws lambda update-function-code \
  --function-name unsubscribeNotifications \
  --zip-file fileb://unsubscribeNotifications.zip \
  --region $REGION > /dev/null 2>&1

echo "   ✓ unsubscribeNotifications deployed"

cd ../../..

echo "✅ Lambda functions deployed"
echo ""

# Step 4: Test SNS
echo "📋 Step 4: Testing SNS Connection..."
aws sns publish \
  --topic-arn $SNS_ARN \
  --subject "✅ SUCCESS: Budget Alerts System Active" \
  --message "Your real-time budget alert system is working! You'll now receive email alerts when you're close to your budget limits." \
  --region $REGION > /dev/null 2>&1

echo "✅ Test email sent (check your inbox!)"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "✅ What's been set up:"
echo "   • SNS Topic for email alerts: $SNS_ARN"
echo "   • Lambda role with DynamoDB + SNS permissions"
echo "   • createExpense function (checks budgets)"
echo "   • subscribeNotifications function (for API)"
echo "   • unsubscribeNotifications function (for API)"
echo ""
echo "📧 Configuration saved to: real-time-alerts.env"
echo ""
echo "🚀 Ready to use!"
echo ""
echo "Test it:"
echo "1. Go to your app → Add Expense"
echo "2. Add an expense in a category with a budget"
echo "3. If it brings you to 80%+ of budget..."
echo "4. Check your email for alert! 📬"
echo ""
