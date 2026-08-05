const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const { requireRole, enforceBranchScope } = require("../../middleware/rbac.middleware");
const validate = require("../../middleware/validate");
const { createProductSchema, adjustStockSchema, createTransferSchema } = require("./inventory.validation");
const controller = require("./inventory.controller");

router.use(authenticate);

// Products (catalog is company-wide, not branch-scoped)
router.get("/products", controller.listProducts);
router.post("/products", requireRole("HQ_ADMIN"), validate(createProductSchema), controller.createProduct);

// Stock levels (branch-scoped)
router.get("/", enforceBranchScope, controller.listInventory);
router.put("/", requireRole("HQ_ADMIN", "BRANCH_MANAGER"), validate(adjustStockSchema), controller.setStock);

// Stock transfers
router.get("/transfers", enforceBranchScope, controller.listTransfers);
router.post("/transfer", requireRole("HQ_ADMIN", "BRANCH_MANAGER"), validate(createTransferSchema), controller.requestTransfer);
router.patch("/transfer/:id/approve", requireRole("HQ_ADMIN", "BRANCH_MANAGER"), controller.approveTransfer);
router.patch("/transfer/:id/reject", requireRole("HQ_ADMIN", "BRANCH_MANAGER"), controller.rejectTransfer);

module.exports = router;
