const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // PostgreSQL invalid UUID syntax
  if (err.code === "22P02") {
    statusCode = 404;
    message = "Resource not found";
  }

  // PostgreSQL unique constraint violation
  if (err.code === "23505") {
    statusCode = 400;
    message = "Duplicate field value entered";
  }

  // PostgreSQL NOT NULL / CHECK constraint violation
  if (err.code === "23502" || err.code === "23514") {
    statusCode = 400;
    message = err.detail || err.message || "Validation error";
  }

  // PostgreSQL foreign key violation
  if (err.code === "23503") {
    statusCode = 404;
    message = "Referenced resource not found";
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

export default errorHandler;
