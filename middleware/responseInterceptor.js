// Removes the password from a document, or from every document in an array,
// so a password hash can never leak into a response by accident.
const stripPassword = (value) => {
  if (value === null || value === undefined) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(stripPassword);
  }
  if (typeof value !== "object") {
    return value;
  }

  // Mongoose documents become plain objects before the field is removed.
  const plain = typeof value.toObject === "function" ? value.toObject() : { ...value };
  delete plain.password;
  return plain;
};

// Controllers call this instead of res.json(). It stores the status and body,
// and the interceptor below sends them.
const prepareResponse = (res, statusCode, payload) => {
  res.locals.statusCode = statusCode;
  res.locals.payload = payload;
};

// Runs after the routes and sends the response a controller prepared.
// With nothing prepared, it passes on, so an unknown URL reaches the 404 handler.
const responseInterceptor = (req, res, next) => {
  if (res.headersSent || res.locals.payload === undefined) {
    return next();
  }
  res.status(res.locals.statusCode || 200).json(stripPassword(res.locals.payload));
};

module.exports = responseInterceptor;
module.exports.prepareResponse = prepareResponse;
