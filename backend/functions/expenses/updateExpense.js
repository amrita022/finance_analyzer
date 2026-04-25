const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const dynamo = require("../../utils/dynamoClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);
    const { expenseId } = event.pathParameters;
    const { amount, description, category, date } = JSON.parse(event.body);

    await dynamo.send(new UpdateCommand({
      TableName: "expenses",
      Key: { userId, expenseId },
      UpdateExpression: "set amount = :a, description = :d, category = :c, #dt = :dt",
      ExpressionAttributeNames: { "#dt": "date" },
      ExpressionAttributeValues: {
        ":a": Number(amount),
        ":d": description,
        ":c": category,
        ":dt": date,
      },
    }));

    return response(200, { message: "Expense updated" });
  } catch (err) {
    return response(500, { error: err.message });
  }
};
