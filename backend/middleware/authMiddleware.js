const { CognitoJwtVerifier } = require("aws-jwt-verify");

const verifier = CognitoJwtVerifier.create({
  userPoolId: "ap-south-1_wJr733o4n",
  tokenUse: "access",
  clientId: "4arbgs1cmr4lbkn1a0lmfbml05",
});

const authenticate = async (event) => {
  const authHeader = event.headers?.Authorization || event.headers?.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("No token provided");
  }
  const token = authHeader.split(" ")[1];
  const payload = await verifier.verify(token);
  return payload.sub;
};

module.exports = authenticate;
