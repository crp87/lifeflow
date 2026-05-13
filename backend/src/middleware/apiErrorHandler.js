// Centralized error handling for predictable API responses.
// Keep this middleware last in `app.js`.
const apiErrorHandler = (err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    details: err.details,
  });
};

module.exports = apiErrorHandler;

