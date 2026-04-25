const { PutCommand, QueryCommand, GetCommand } = require("@aws-sdk/lib-dynamodb");
const { PublishCommand } = require("@aws-sdk/client-sns");
const dynamo = require("../../utils/dynamoClient");
const sns = require("../../utils/snsClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");
const { logError, sendGenericError } = require("../../utils/errorHandler");
const { randomUUID } = require("crypto");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);
    const { amount, description, category, date } = JSON.parse(event.body);

    const item = {
      userId,
      expenseId: randomUUID(),
      amount: Number(amount),
      description,
      category,
      date,
      createdAt: new Date().toISOString(),
    };

    // Save expense
    await dynamo.send(new PutCommand({ TableName: "expenses", Item: item }));

    // Check if user should be notified about budget
    await checkAndNotifyBudget(userId, category, Number(amount));

    return response(201, { message: "Expense created", expense: item });
  } catch (err) {
    logError("createExpense", err);
    if (err.message.includes("No token provided")) {
      return response(401, { error: "Unauthorized" });
    }
    return sendGenericError(response, 500, "Failed to create expense");
  }
};

async function checkAndNotifyBudget(userId, category, expenseAmount) {
  try {
    // Get user's budget for this category
    const budgetResult = await dynamo.send(new QueryCommand({
      TableName: "budgets",
      KeyConditionExpression: "userId = :uid AND #cat = :cat",
      ExpressionAttributeNames: { "#cat": "category" },
      ExpressionAttributeValues: {
        ":uid": userId,
        ":cat": category,
      },
    }));

    const budget = budgetResult.Items?.[0];
    if (!budget) return; // No budget set for this category

    // Get all expenses for this category in current month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const expensesResult = await dynamo.send(new QueryCommand({
      TableName: "expenses",
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: { ":uid": userId },
    }));

    const monthlyExpenses = (expensesResult.Items || []).filter(e => {
      const expenseDate = new Date(e.date);
      return (
        e.category === category &&
        expenseDate.getMonth() === currentMonth &&
        expenseDate.getFullYear() === currentYear
      );
    });

    // Calculate total spent in this category this month
    const totalSpentBefore = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const totalSpentAfter = totalSpentBefore + expenseAmount;
    const monthlyLimit = Number(budget.monthlyLimit || 0);

    if (monthlyLimit <= 0) return; // Invalid budget

    const percentageUsed = (totalSpentAfter / monthlyLimit) * 100;

    // Determine if notification should be sent
    const isOverBudget = totalSpentAfter > monthlyLimit;
    const isNearBudget = percentageUsed >= 80 && percentageUsed < 100;
    const isAtBudget = percentageUsed >= 100;

    if (isNearBudget || isOverBudget) {
      await sendBudgetAlert(userId, category, totalSpentAfter, monthlyLimit, percentageUsed, expenseAmount);
    }
  } catch (err) {
    console.error("Error checking budget:", err);
    // Don't throw - we don't want expense creation to fail if notification fails
  }
}

async function sendBudgetAlert(userId, category, totalSpent, limit, percentageUsed, amount) {
  try {
    // Get user info
    const userResult = await dynamo.send(new GetCommand({
      TableName: "users",
      Key: { userId },
    }));

    const user = userResult.Item;
    if (!user?.email || !user?.notificationsEnabled) return; // User not subscribed

    const userName = user.name || "User";
    const email = user.email;

    // Determine alert level
    const isOver = totalSpent > limit;
    const level = isOver ? "🚨 OVER BUDGET" : "⚠️ WARNING";
    const remaining = limit - totalSpent;

    const message = `Hi ${userName},

${level}

You just added an expense of Rs. ${amount.toFixed(2)} to your ${category} spending.

📊 ${category} Category Status:
   Total Spent: Rs. ${totalSpent.toFixed(2)}
   Budget Limit: Rs. ${limit.toFixed(2)}
   Usage: ${percentageUsed.toFixed(1)}%
   Remaining: Rs. ${remaining.toFixed(2)}

${isOver 
  ? `❌ You have EXCEEDED your ${category} budget by Rs. ${Math.abs(remaining).toFixed(2)}!` 
  : `⚠️ Only Rs. ${remaining.toFixed(2)} remaining in your ${category} budget this month.`
}

💡 Consider:
- Reviewing your spending in this category
- Adjusting your budget for next month
- Setting spending limits to stay on track

Stay financially aware!
Best regards,
FinanceAI Team`;

    const subject = isOver 
      ? `🚨 ALERT: ${category} Budget Exceeded!` 
      : `⚠️ WARNING: ${category} Budget at ${percentageUsed.toFixed(0)}%`;

    const topicArn = process.env.SNS_TOPIC_ARN;
    if (!topicArn) {
      console.error("SNS_TOPIC_ARN not configured");
      return;
    }

    await sns.send(new PublishCommand({
      TopicArn: topicArn,
      Subject: subject,
      Message: message,
    }));

    console.log(`Budget alert sent to ${email} for ${category}`);
  } catch (err) {
    console.error("Error sending budget alert:", err);
  }
}
