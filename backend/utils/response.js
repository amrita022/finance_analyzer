const response = (statusCode, body) => {
  const corsOrigin = process.env.CORS_ORIGIN || "*";
  
  return {
    statusCode,
    headers: {
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  };
};

module.exports = response;
