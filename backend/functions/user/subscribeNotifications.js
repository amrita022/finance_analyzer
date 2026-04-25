const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const dynamo = require("../../utils/dynamoClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);
    const { email } = JSON.parse(event.body || "{}");

    if (!email || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      return response(400, { error: "Valid email is required" });
    }

    // Update user profile with email and notification preference
    await dynamo.send(new UpdateCommand({
      TableName: "users",
      Key: { userId },
      UpdateExpression: "SET email = :email, notificationsEnabled = :enabled",
      ExpressionAttributeValues: {
        ":email": email,
        ":enabled": true,
      },
    }));

    return response(200, { message: "Email subscribed successfully" });
  } catch (err) {
    return response(500, { error: err.message });
  }
};
