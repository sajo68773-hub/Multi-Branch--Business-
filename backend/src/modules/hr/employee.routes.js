const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const { requireRole, enforceBranchScope } = require("../../middleware/rbac.middleware");
const validate = require("../../middleware/validate");
const { createEmployeeSchema, updateEmployeeSchema } = require("./employee.validation");
const controller = require("./employee.controller");

router.use(authenticate);

router.get("/", requireRole("HQ_ADMIN", "BRANCH_MANAGER", "HR_OFFICER"), enforceBranchScope, controller.list);
router.get("/:id", requireRole("HQ_ADMIN", "BRANCH_MANAGER", "HR_OFFICER"), controller.getById);
router.post("/", requireRole("HQ_ADMIN", "HR_OFFICER"), validate(createEmployeeSchema), controller.create);
router.patch("/:id", requireRole("HQ_ADMIN", "HR_OFFICER"), validate(updateEmployeeSchema), controller.update);

router.post("/:id/check-in", controller.checkIn);
router.post("/:id/check-out", controller.checkOut);
router.get("/:id/attendance", controller.attendanceSummary);

module.exports = router;
