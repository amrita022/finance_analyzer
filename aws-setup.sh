#!/bin/bash

# AWS SNS & SQS Setup Script for Monthly Notifications
# Prerequisites: AWS CLI installed and configured

REGION="ap-south-1"
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
LAMBDA_ROLE_NAME="FinanceAI-Lambda-Role"
SNS_TOPIC_NAME="finance-ai-monthly-notifications"
SQS_QUEUE_NAME="finance-ai-over-budget-alerts"

echo "🚀 Setting up SNS & SQS for FinanceAI Monthly Notifications"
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

# Step 2: Attach policies to Lambda role
echo "📋 Step 2: Attaching IAM Policies..."
aws iam attach-role-policy \
  --role-name $LAMBDA_ROLE_NAME \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

aws iam put-role-policy \
  --role-name $LAMBDA_ROLE_NAME \
  --policy-name DynamoDBAccess \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Action": [
          "dynamodb:Query",
          "dynamodb:Scan",
          "dynamodb:GetItem",
          "dynamodb:UpdateItem"
        ],
        "Resource": "arn:aws:dynamodb:'$REGION':'$ACCOUNT_ID':table/*"
      },
      {
        "Effect": "Allow",
        "Action": [
          "sns:Publish"
        ],
        "Resource": "arn:aws:sns:'$REGION':'$ACCOUNT_ID':'$SNS_TOPIC_NAME'"
      },
      {
        "Effect": "Allow",
        "Action": [
          "sqs:SendMessage"
        ],
        "Resource": "arn:aws:sqs:'$REGION':'$ACCOUNT_ID':'$SQS_QUEUE_NAME'"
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

# Step 4: Create SQS Queue
echo "📋 Step 4: Creating SQS Queue..."
SQS_QUEUE_URL=$(aws sqs create-queue \
  --queue-name $SQS_QUEUE_NAME \
  --region $REGION \
  --query 'QueueUrl' \
  --output text)

SQS_QUEUE_ARN=$(aws sqs get-queue-attributes \
  --queue-url $SQS_QUEUE_URL \
  --attribute-names QueueArn \
  --region $REGION \
  --query 'Attributes.QueueArn' \
  --output text)

echo "✓ SQS Queue URL: $SQS_QUEUE_URL"
echo "✓ SQS Queue ARN: $SQS_QUEUE_ARN"

# Step 5: Create SNS subscription for email
echo "📋 Step 5: Setting up SNS Email Subscription..."
read -p "Enter your email address for notifications: " EMAIL

aws sns subscribe \
  --topic-arn $SNS_TOPIC_ARN \
  --protocol email \
  --notification-endpoint $EMAIL \
  --region $REGION

echo "✓ Email subscription created. Check your email for confirmation!"

# Step 6: Create EventBridge Rule for monthly trigger
echo "📋 Step 6: Creating EventBridge Rule for monthly trigger..."
aws events put-rule \
  --name finance-ai-monthly-notification \
  --schedule-expression "cron(0 9 1 * ? *)" \
  --state ENABLED \
  --region $REGION

echo "✓ EventBridge rule created (runs on 1st of each month at 9 AM UTC)"

# Step 7: Save configuration
echo "📋 Step 7: Saving configuration..."
cat > aws-config.env << EOF
# FinanceAI AWS Configuration
# Generated on $(date)

# SNS
SNS_TOPIC_ARN=$SNS_TOPIC_ARN

# SQS
SQS_QUEUE_URL=$SQS_QUEUE_URL
SQS_QUEUE_ARN=$SQS_QUEUE_ARN

# IAM
LAMBDA_ROLE_ARN=$ROLE_ARN

# Metadata
AWS_REGION=$REGION
AWS_ACCOUNT_ID=$ACCOUNT_ID
EOF

echo "✓ Configuration saved to aws-config.env"

# Print summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ SNS & SQS Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📌 Next Steps:"
echo "1. Add these environment variables to your Lambda functions:"
echo "   - SNS_TOPIC_ARN=$SNS_TOPIC_ARN"
echo "   - SQS_QUEUE_URL=$SQS_QUEUE_URL"
echo ""
echo "2. Deploy the Lambda functions:"
echo "   - sendMonthlyNotification.js (triggered by EventBridge)"
echo "   - subscribeNotifications.js (API endpoint)"
echo "   - unsubscribeNotifications.js (API endpoint)"
echo ""
echo "3. Confirm your email subscription in your inbox"
echo ""
echo "📲 Test the notification:"
echo "   aws lambda invoke --function-name sendMonthlyNotification-function --region $REGION --cli-binary-format raw-in-base64-out response.json"
echo ""
echo "🎉 Your monthly notifications are ready!"
