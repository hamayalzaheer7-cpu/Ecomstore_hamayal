const notFound = (req, res, next) => {
  const error = new Error(`Route Not Found: ${req.originalUrl}`);

  res.status(404);
  next(error);
};

// Global Error Handler
const errorHandler = (error, req, res, next) => {
  const statusCode =
    res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    message: error.message || "Internal Server Error",

    // Stack trace only in development
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
