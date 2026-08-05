const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const { requireRole, enforceBranchScope } = require("../../middleware/rbac.middleware");
const controller = require("./report.controller");

router.use(authenticate, requireRole("HQ_ADMIN", "BRANCH_MANAGER"), enforceBranchScope);

router.get("/sales-summary", controller.salesSummary);
router.get("/low-stock", controller.lowStock);
router.get("/top-products", controller.topProducts);

module.exports = router;
