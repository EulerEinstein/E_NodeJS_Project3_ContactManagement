const { constants } = require("../constants");

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode;

  if (!statusCode || statusCode === 200) {
    statusCode = constants.SERVER_ERROR;
  }

  if (err.status >= 400 && err.status < 500) {
    statusCode = err.status;
  }

  if (err.name === "ValidationError" || err.code === 11000) {
    statusCode = constants.VALIDATION_ERROR;
  }

  if (err.name === "CastError") {
    statusCode = constants.NOT_FOUND;
  }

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
