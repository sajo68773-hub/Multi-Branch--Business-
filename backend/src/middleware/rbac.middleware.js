const ApiError = require("../utils/ApiError");

// requireRole("HQ_ADMIN", "BRANCH_MANAGER") -> user must hold at least one of these roles
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const userRoles = req.user?.roles || [];
    const allowed = userRoles.some((r) => allowedRoles.includes(r));
    if (!allowed) {
      throw new ApiError(403, "You do not have permission to perform this action");
    }
    next();
  };
}

// Enforces branch data isolation: HQ_ADMIN can see every branch; everyone else
// is restricted to their own branchId. Expects the target branch id to be
// available at req.params.branchId or req.query.branchId or req.body.branchId.
function enforceBranchScope(req, res, next) {
  const userRoles = req.user?.roles || [];
  if (userRoles.includes("HQ_ADMIN")) return next();

  const targetBranchId =
    req.params.branchId || req.query.branchId || req.body.branchId;

  if (targetBranchId && targetBranchId !== req.user.branchId) {
    throw new ApiError(403, "You cannot access data outside your own branch");
  }
  next();
}

module.exports = { requireRole, enforceBranchScope };
