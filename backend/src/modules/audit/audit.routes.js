const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const { requireRole } = require("../../middleware/rbac.middleware");
const { listAuditLogs } = require("./audit.controller");

// GET /api/v1/audit-logs — HQ Admin only, company-wide visibility
router.get("/", authenticate, requireRole("HQ_ADMIN"), listAuditLogs);

module.exports = router;
