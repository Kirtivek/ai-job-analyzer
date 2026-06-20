const { AppError } = require("../utils/appError");

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError(result.error.issues[0]?.message || "Invalid request body.", 400, "VALIDATION_ERROR"));
    }

    req.body = result.data;
    return next();
  };
}

module.exports = { validate };
