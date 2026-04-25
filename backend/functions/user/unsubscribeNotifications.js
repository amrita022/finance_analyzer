const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const dynamo = require("../../utils/dynamoClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);

    // Disable notifications for user
    await dynamo.send(new UpdateCommand({
      TableName: "users",
      Key: { userId },
      UpdateExpression: "SET notificationsEnabled = :enabled",
      ExpressionAttributeValues: {
        ":enabled": false,
      },
    }));

    return response(200, { message: "Unsubscribed from notifications" });
  } catch (err) {
    return response(500, { error: err.message });
  }
};
