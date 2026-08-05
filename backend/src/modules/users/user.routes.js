const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const { requireRole, enforceBranchScope } = require("../../middleware/rbac.middleware");
const validate = require("../../middleware/validate");
const { createUserSchema, updateUserSchema } = require("./user.validation");
const controller = require("./user.controller");

router.use(authenticate);

router.get("/", requireRole("HQ_ADMIN", "BRANCH_MANAGER"), enforceBranchScope, controller.list);
router.get("/:id", requireRole("HQ_ADMIN", "BRANCH_MANAGER"), controller.getById);
router.post("/", requireRole("HQ_ADMIN"), validate(createUserSchema), controller.create);
router.patch("/:id", requireRole("HQ_ADMIN"), validate(updateUserSchema), controller.update);
router.patch("/:id/reset-password", requireRole("HQ_ADMIN"), controller.resetPassword);

module.exports = router;
