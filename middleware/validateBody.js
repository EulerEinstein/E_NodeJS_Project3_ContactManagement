const asyncHandler = require("express-async-handler");

// Every named field must be present. Used by register, login, and create contact.
// An empty string counts as missing, because "" is falsy.
const requireFields = (fields) => {
  return asyncHandler(async (req, res, next) => {
    // !req.body covers a request sent with no JSON body at all.
    const missing = fields.some((field) => !req.body || !req.body[field]);
    if (missing) {
      res.status(400);
      throw new Error("All fields are mandatory!");
    }
    next();
  });
};

// At least one named field must be present. Used by update contact, so a
// client can change only the phone and leave name and email out.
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
