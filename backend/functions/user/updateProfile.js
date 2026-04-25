const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const dynamo = require("../../utils/dynamoClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);
    const { name, college, monthlyIncome, currency, notifications } = JSON.parse(event.body);

    const item = {
      userId,
      name,
      college,
      monthlyIncome: Number(monthlyIncome),
      currency: currency || "INR",
      notifications: notifications !== undefined ? notifications : true,
      updatedAt: new Date().toISOString(),
    };

    await dynamo.send(new PutCommand({ TableName: "users", Item: item }));
    return response(200, { message: "Profile updated", profile: item });
  } catch (err) {
    return response(500, { error: err.message });
  }
};
