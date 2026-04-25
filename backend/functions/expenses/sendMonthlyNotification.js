const { QueryCommand, ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { PublishCommand } = require("@aws-sdk/client-sns");
const { SendMessageCommand } = require("@aws-sdk/client-sqs");
const dynamo = require("../../utils/dynamoClient");
const sns = require("../../utils/snsClient");
const sqs = require("../../utils/sqsClient");
const response = require("../../utils/response");

// Lambda triggered by EventBridge on first day of month
exports.handler = async (event) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get all users with notifications enabled
    const usersResult = await dynamo.send(new ScanCommand({
      TableName: "users",
      FilterExpression: "notificationsEnabled = :enabled AND attribute_exists(email)",
      ExpressionAttributeValues: {
        ":enabled": true,
      },
    }));

    const users = usersResult.Items || [];
    console.log(`Processing notifications for ${users.length} users`);

    for (const user of users) {
      try {
        await sendMonthlyNotification(user, currentMonth, currentYear);
      } catch (err) {
        console.error(`Error processing user ${user.userId}:`, err.message);
      }
    }

    return response(200, { 
      message: `Processed notifications for ${users.length} users`,
      count: users.length 
    });
  } catch (err) {
    console.error("Error in sendMonthlyNotification:", err);
    return response(500, { error: err.message });
  }
};

async function sendMonthlyNotification(user, month, year) {
  const userId = user.userId;
  const email = user.email;
  const userName = user.name || "User";

  // Get user's expenses for current month
  const expensesResult = await dynamo.send(new QueryCommand({
    TableName: "expenses",
    KeyConditionExpression: "userId = :uid",
    ExpressionAttributeValues: { ":uid": userId },
  }));

  const monthlyExpenses = (expensesResult.Items || []).filter(e => {
    const expenseDate = new Date(e.date);
    return expenseDate.getMonth() === month && expenseDate.getFullYear() === year;
  });

  // Get user's budgets
  const budgetsResult = await dynamo.send(new QueryCommand({
    TableName: "budgets",
    KeyConditionExpression: "userId = :uid",
    ExpressionAttributeValues: { ":uid": userId },
  }));

  const budgets = budgetsResult.Items || [];

  // Calculate spending by category
  const spentByCategory = {};
  monthlyExpenses.forEach(e => {
    spentByCategory[e.category] = (spentByCategory[e.category] || 0) + Number(e.amount || 0);
  });

  // Build notification message
  const totalSpent = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const message = buildEmailMessage(userName, month, year, spentByCategory, budgets, totalSpent);

  // Send via SNS
  const topicArn = process.env.SNS_TOPIC_ARN;
  if (!topicArn) {
    throw new Error("SNS_TOPIC_ARN environment variable not set");
  }

  await sns.send(new PublishCommand({
    TopicArn: topicArn,
    Subject: `Your Monthly Spending Summary for ${getMonthName(month)} ${year}`,
    Message: message,
  }));

  // Also send to SQS for additional processing (e.g., SMS alerts for over-budget)
  const sqsQueueUrl = process.env.SQS_QUEUE_URL;
  if (sqsQueueUrl) {
    const overBudgetCategories = budgets
      .filter(b => (spentByCategory[b.category] || 0) > b.monthlyLimit)
      .map(b => ({
        category: b.category,
        spent: spentByCategory[b.category] || 0,
        limit: b.monthlyLimit,
      }));

    if (overBudgetCategories.length > 0) {
      await sqs.send(new SendMessageCommand({
        QueueUrl: sqsQueueUrl,
        MessageBody: JSON.stringify({
          userId,
          email,
          userName,
          month,
          year,
          overBudgetCategories,
        }),
      }));
    }
  }

  console.log(`Sent notification to ${email}`);
}

function buildEmailMessage(userName, month, year, spentByCategory, budgets, totalSpent) {
  const monthName = getMonthName(month);
  
  let categoryBreakdown = "";
  budgets.forEach(budget => {
    const spent = spentByCategory[budget.category] || 0;
    const percentage = (spent / budget.monthlyLimit * 100).toFixed(1);
    const status = spent > budget.monthlyLimit ? "⚠️ OVER BUDGET" : "✓";
    categoryBreakdown += `
${budget.category}:
  Spent: Rs. ${spent.toFixed(2)}
  Budget: Rs. ${budget.monthlyLimit}
  Usage: ${percentage}% ${status}
`;
  });

  return `Hi ${userName},

Here's your spending summary for ${monthName} ${year}:

TOTAL SPENT: Rs. ${totalSpent.toFixed(2)}

CATEGORY BREAKDOWN:
${categoryBreakdown}

RECOMMENDATIONS:
- Review your spending patterns to stay within budget
- Categories in red are over their monthly limit
- Consider adjusting budgets for next month

Keep tracking your expenses and stay financially healthy!

Best regards,
FinanceAI Team`;
}

function getMonthName(monthIndex) {
  const months = ["January", "February", "March", "April", "May", "June",
                  "July", "August", "September", "October", "November", "December"];
  return months[monthIndex];
}
