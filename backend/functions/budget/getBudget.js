const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const dynamo = require("../../utils/dynamoClient");
const response = require("../../utils/response");
const authenticate = require("../../middleware/authMiddleware");

exports.handler = async (event) => {
  try {
    const userId = await authenticate(event);

    const result = await dynamo.send(new QueryCommand({
      TableName: "budgets",
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: { ":uid": userId },
    }));

    return response(200, { budgets: result.Items });
  } catch (err) {
    return response(500, { error: err.message });
  }
};
