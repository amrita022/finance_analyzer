const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const dynamo = require("../../utils/dynamoClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);
    const { category, monthlyLimit, carryForward } = JSON.parse(event.body);

    const item = {
      userId,
      category,
      monthlyLimit: Number(monthlyLimit),
      carryForward: carryForward || false,
      updatedAt: new Date().toISOString(),
    };

    await dynamo.send(new PutCommand({ TableName: "budgets", Item: item }));
    return response(200, { message: "Budget set", budget: item });
  } catch (err) {
    return response(500, { error: err.message });
  }
};
