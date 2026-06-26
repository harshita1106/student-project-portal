// Centralized error handling middleware
export const errorHandler = (err, req, res, next) => {
  console.error(`💥 [ERROR] ${req.method} ${req.url}:`, err);

  const statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred on the server.';
  let errors = err.errors || null;

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: Object.keys(err.errors).reduce((acc, key) => {
        acc[key] = err.errors[key].message;
        return acc;
      }, {})
    });
  }

  // Handle Mongoose Cast Error (e.g. invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid format for field: ${err.path}.`
    });
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `A project or record with this ${field} already exists.`
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors
  });
};

// Helper class for operational errors
export class AppError extends Error {
  constructor(message, statusCode, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}
