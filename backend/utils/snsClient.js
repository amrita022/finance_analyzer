const { SNSClient } = require("@aws-sdk/client-sns");

const sns = new SNSClient({ region: "ap-south-1" });

module.exports = sns;
