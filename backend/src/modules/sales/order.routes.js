const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const { requireRole, enforceBranchScope } = require("../../middleware/rbac.middleware");
const validate = require("../../middleware/validate");
const { createOrderSchema, recordPaymentSchema } = require("./order.validation");
const controller = require("./order.controller");

router.use(authenticate);

router.get("/", enforceBranchScope, controller.list);
router.get("/:id", controller.getById);
router.get("/:id/invoice", controller.getInvoice);
router.post("/", requireRole("CASHIER", "BRANCH_MANAGER", "HQ_ADMIN"), validate(createOrderSchema), controller.create);
router.patch("/:id/cancel", requireRole("BRANCH_MANAGER", "HQ_ADMIN"), controller.cancel);
router.post("/:id/payments", requireRole("CASHIER", "BRANCH_MANAGER", "HQ_ADMIN"), validate(recordPaymentSchema), controller.recordPayment);

module.exports = router;
