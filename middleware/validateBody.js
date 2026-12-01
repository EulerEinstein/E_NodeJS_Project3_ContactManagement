const asyncHandler = require("express-async-handler");

const requireFields = (fields) => {
  return asyncHandler(async (req, res, next) => {
    const missing = fields.some((field) => !req.body || !req.body[field]);
    if (missing) {
      res.status(400);
      throw new Error("All fields are mandatory!");
    }
    next();
  });
};

const requireAnyField = (fields) => {
  return asyncHandler(async (req, res, next) => {
    const present = fields.some((field) => req.body && req.body[field]);
    if (!present) {
      res.status(400);
      throw new Error("All fields are mandatory!");
    }
    next();
  });
};

module.exports = { requireFields, requireAnyField };
