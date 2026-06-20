const { AppError } = require("../utils/appError");

function notFoundHandler(req, res) {
  res.status(404).json({ error: "Route not found" });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = statusCode === 500 ? "Something went wrong." : error.message;

  if (statusCode === 500) {
    console.error(`[server-error] ${error.message}`);
  }

  return res.status(statusCode).json({
    error: message,
    code: error.code || "SERVER_ERROR",
  });
}

module.exports = { errorHandler, notFoundHandler };
