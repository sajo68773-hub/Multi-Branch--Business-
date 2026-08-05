const logger = require("../config/logger");

// Centralized error handler — must be registered LAST in app.js.
// Maps ApiError (operational) to its statusCode; anything unexpected
// becomes a generic 500 so internals are never leaked to the client.
// eslint-disable-next-line no-unused-vars
function errorMiddleware(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || false;

  if (!isOperational) {
    logger.error({ err }, "Unexpected error");
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message: isOperational ? err.message : "Internal server error",
      details: err.details,
    },
  });
}

function notFoundMiddleware(req, res) {
  res.status(404).json({ success: false, error: { message: `Route ${req.originalUrl} not found` } });
}

module.exports = { errorMiddleware, notFoundMiddleware };
