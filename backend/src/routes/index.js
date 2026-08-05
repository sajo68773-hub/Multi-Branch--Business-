const router = require("express").Router();

router.use("/auth", require("../modules/auth/auth.routes"));
router.use("/branches", require("../modules/branches/branch.routes"));
router.use("/users", require("../modules/users/user.routes"));
router.use("/employees", require("../modules/hr/employee.routes"));
router.use("/inventory", require("../modules/inventory/inventory.routes"));
router.use("/orders", require("../modules/sales/order.routes"));
router.use("/reports", require("../modules/reports/report.routes"));
router.use("/notifications", require("../modules/notifications/notification.routes"));
router.use("/audit-logs", require("../modules/audit/audit.routes"));

router.get("/health", (req, res) => res.json({ success: true, status: "ok", timestamp: new Date().toISOString() }));

module.exports = router;
