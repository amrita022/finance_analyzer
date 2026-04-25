/**
 * Error handling utility for Lambda functions
 * Logs detailed errors for debugging but returns generic messages to clients
 */

const logError = (context, error, details = {}) => {
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    context,
    error: error.message,
    stack: error.stack,
    details
  }));
};

const sendGenericError = (response, statusCode = 500, message = "An error occurred") => {
  return response(statusCode, {
    error: message,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  logError,
  sendGenericError
};
