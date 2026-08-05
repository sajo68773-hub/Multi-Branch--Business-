// Standard operational error class used across the app.
// Lets controllers `throw new ApiError(404, "Not found")` and have the
// centralized error middleware translate it into a consistent JSON response.
class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
