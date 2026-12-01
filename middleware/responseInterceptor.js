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

  const plain = typeof value.toObject === "function" ? value.toObject() : { ...value };
  delete plain.password;
  return plain;
};

const prepareResponse = (res, statusCode, payload) => {
  res.locals.statusCode = statusCode;
  res.locals.payload = payload;
};

const responseInterceptor = (req, res, next) => {
  if (res.headersSent || res.locals.payload === undefined) {
    return next();
  }
  res.status(res.locals.statusCode || 200).json(stripPassword(res.locals.payload));
};

module.exports = responseInterceptor;
module.exports.prepareResponse = prepareResponse;
