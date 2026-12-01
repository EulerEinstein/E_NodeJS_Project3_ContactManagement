const { constants } = require("../constants");

// Express answers errors with an HTML page by default. This handler turns
// every thrown error into JSON: { title, message, stackTrace }.
// It has four parameters, so Express only calls it when an error is passed on.
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode;

  // Express starts every response at 200. An error that arrives with 200
  // still set was not expected by the controller, so treat it as 500.
  if (!statusCode || statusCode === 200) {
    statusCode = constants.SERVER_ERROR;
  }

  // Errors raised by Express itself carry their own status, for example
  // 400 when the request body is not valid JSON.
  if (err.status >= 400 && err.status < 500) {
    statusCode = err.status;
  }

  // ValidationError: Mongoose rejected a save because a field is invalid.
  // 11000: MongoDB's duplicate-key code (the unique email on users).
  // Both are the client's mistake, so 400.
  if (err.name === "ValidationError" || err.code === 11000) {
    statusCode = constants.VALIDATION_ERROR;
  }

  // CastError: the :id in the URL is not a valid ObjectId, such as "abc".
  // No document can have that id, so answer 404 rather than 500.
  if (err.name === "CastError") {
    statusCode = constants.NOT_FOUND;
  }

  // A short label for the status chosen above.
  let title = "Server Error";
  switch (statusCode) {
    case constants.VALIDATION_ERROR:
      title = "Validation Failed";
      break;
    case constants.NOT_FOUND:
      title = "Not Found";
      break;
    case constants.UNAUTHORIZED:
      title = "Unauthorized";
      break;
    case constants.FORBIDDEN:
      title = "Forbidden";
      break;
    case constants.SERVER_ERROR:
      title = "Server Error";
      break;
    default:
      title = "Error";
      break;
  }

  res.status(statusCode).json({
    title,
    message: err.message,
    stackTrace: err.stack,
  });
};

module.exports = errorHandler;
