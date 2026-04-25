const { SQSClient } = require("@aws-sdk/client-sqs");

const sqs = new SQSClient({ region: "ap-south-1" });

module.exports = sqs;
