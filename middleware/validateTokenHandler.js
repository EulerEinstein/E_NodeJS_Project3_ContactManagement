const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");

const validateToken = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer")) {
    token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECERT);
      req.user = decoded.user;
      next();
      return;
    } catch (error) {
      res.status(401);
      throw new Error("User is not authorized");
    }
  }

  res.status(401);
  throw new Error("User is not authorized or token is missing");
});

module.exports = validateToken;
