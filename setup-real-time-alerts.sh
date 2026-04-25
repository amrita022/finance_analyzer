#!/bin/bash

# Real-Time Budget Alerts - SNS Setup
# Sends email alerts when users are close to or over budget

REGION="ap-south-1"
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
LAMBDA_ROLE_NAME="FinanceAI-Lambda-Role"
SNS_TOPIC_NAME="finance-ai-budget-alerts"

echo "🚀 Setting up Real-Time Budget Alerts"
echo "Region: $REGION"
echo "Account ID: $ACCOUNT_ID"

# Step 1: Create IAM Role for Lambda
echo "📋 Step 1: Creating IAM Role..."
ROLE_ARN=$(aws iam create-role \
  --role-name $LAMBDA_ROLE_NAME \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Principal": {
          "Service": "lambda.amazonaws.com"
        },
        "Action": "sts:AssumeRole"
      }
    ]
  }' \
  --query 'Role.Arn' \
  --output text 2>/dev/null || aws iam get-role --role-name $LAMBDA_ROLE_NAME --query 'Role.Arn' --output text)

echo "✓ Role ARN: $ROLE_ARN"

# Step 2: Attach policies
echo "📋 Step 2: Attaching IAM Policies..."
aws iam attach-role-policy \
  --role-name $LAMBDA_ROLE_NAME \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

aws iam put-role-policy \
  --role-name $LAMBDA_ROLE_NAME \
  --policy-name DynamoDBAndSNSAccess \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Action": [
          "dynamodb:Query",
          "dynamodb:GetItem",
          "dynamodb:PutItem"
        ],
        "Resource": "arn:aws:dynamodb:'$REGION':'$ACCOUNT_ID':table/*"
      },
      {
        "Effect": "Allow",
        "Action": [
          "sns:Publish"
        ],
        "Resource": "arn:aws:sns:'$REGION':'$ACCOUNT_ID':'$SNS_TOPIC_NAME'"
      }
    ]
  }'

echo "✓ Policies attached"

# Step 3: Create SNS Topic
echo "📋 Step 3: Creating SNS Topic..."
SNS_TOPIC_ARN=$(aws sns create-topic \
  --name $SNS_TOPIC_NAME \
  --region $REGION \
  --query 'TopicArn' \
  --output text)

echo "✓ SNS Topic ARN: $SNS_TOPIC_ARN"

# Step 4: Create email subscription
echo "📋 Step 4: Setting up Email Alerts..."
read -p "Enter your email address for budget alerts: " EMAIL

aws sns subscribe \
  --topic-arn $SNS_TOPIC_ARN \
  --protocol email \
  --notification-endpoint $EMAIL \
  --region $REGION

echo "✓ Email subscription created. Check your email for confirmation!"

# Step 5: Save configuration
echo "📋 Step 5: Saving configuration..."
cat > real-time-alerts.env << EOF
# Real-Time Budget Alerts Configuration
# Generated on $(date)

SNS_TOPIC_ARN=$SNS_TOPIC_ARN
LAMBDA_ROLE_ARN=$ROLE_ARN
AWS_REGION=$REGION
AWS_ACCOUNT_ID=$ACCOUNT_ID
ALERT_EMAIL=$EMAIL
EOF

echo "✓ Configuration saved to real-time-alerts.env"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Budget Alert Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📌 Next Steps:"
echo "1. Confirm your email subscription (check inbox)"
echo "2. Set SNS_TOPIC_ARN environment variable:"
echo "   export SNS_TOPIC_ARN=$SNS_TOPIC_ARN"
echo "3. Deploy updated Lambda functions:"
echo "   - createExpense.js (now checks budgets)"
echo "   - subscribeNotifications.js"
echo ""
echo "🎉 Real-time budget alerts are ready!"
