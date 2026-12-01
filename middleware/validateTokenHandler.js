const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");

// Gate for private routes. The request reaches the controller only when it
// carries a valid token in the header "Authorization: Bearer <token>".
const validateToken = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer")) {
    token = authHeader.split(" ")[1];
    try {
      // Checks the signature and the 15-minute expiry, and throws if either fails.
      // The secret name is spelled SECERT on purpose, to match .env and login.
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECERT);
      // Login signed { user: { username, email, id } }. Controllers read req.user.id.
      req.user = decoded.user;
      next();
      return;
    } catch (error) {
      // A token was sent, but it is forged or expired.
      res.status(401);
      throw new Error("User is not authorized");
    }
  }

  // No header, or a header that is not a Bearer token.
  res.status(401);
  throw new Error("User is not authorized or token is missing");
});

module.exports = validateToken;
