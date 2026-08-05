const ApiError = require("../utils/ApiError");

// Generic Zod-schema validation middleware.
// Usage: router.post("/", validate(schema), controller)
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      path: i.path.join("."),
      message: i.message,
    }));
    return next(new ApiError(400, "Validation failed", details));
  }
  req.body = result.data;
  next();
};

module.exports = validate;
