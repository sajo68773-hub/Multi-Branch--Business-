const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const { requireRole } = require("../../middleware/rbac.middleware");
const validate = require("../../middleware/validate");
const { createBranchSchema, updateBranchSchema } = require("./branch.validation");
const controller = require("./branch.controller");

router.use(authenticate);

router.get("/", controller.list); // all authenticated users can view branch list (e.g. for dropdowns)
router.get("/:id", controller.getById);
router.post("/", requireRole("HQ_ADMIN"), validate(createBranchSchema), controller.create);
router.patch("/:id", requireRole("HQ_ADMIN"), validate(updateBranchSchema), controller.update);
router.patch("/:id/deactivate", requireRole("HQ_ADMIN"), controller.deactivate);
router.patch("/:id/activate", requireRole("HQ_ADMIN"), controller.activate);

module.exports = router;
