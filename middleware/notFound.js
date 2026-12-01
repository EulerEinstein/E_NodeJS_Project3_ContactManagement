// Catches any request that no route answered, such as GET /api/unknown,
// and passes a 404 to the error handler so the client gets JSON, not HTML.
const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

module.exports = notFound;
