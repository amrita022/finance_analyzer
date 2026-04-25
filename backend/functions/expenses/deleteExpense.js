const { DeleteCommand } = require("@aws-sdk/lib-dynamodb");
const dynamo = require("../../utils/dynamoClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);
    const { expenseId } = event.pathParameters;

    await dynamo.send(new DeleteCommand({
      TableName: "expenses",
      Key: { userId, expenseId },
    }));

    return response(200, { message: "Expense deleted" });
  } catch (err) {
    return response(500, { error: err.message });
  }
};
