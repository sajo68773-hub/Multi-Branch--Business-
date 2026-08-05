const { verifyAccessToken } = require("../utils/jwt");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

// Verifies the Bearer JWT and attaches { id, branchId, roles } to req.user.
// Downstream RBAC / branch-scoping middleware rely on req.user being set here.
const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Missing or malformed Authorization header");
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, branchId: payload.branchId, roles: payload.roles || [] };
    next();
  } catch (err) {
    throw new ApiError(401, "Invalid or expired access token");
  }
});

module.exports = { authenticate };
