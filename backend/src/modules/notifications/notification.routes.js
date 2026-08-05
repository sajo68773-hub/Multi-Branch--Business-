const router = require("express").Router();
const { authenticate } = require("../../middleware/auth.middleware");
const controller = require("./notification.controller");

router.use(authenticate);
router.get("/", controller.list);
router.patch("/:id/read", controller.markRead);

module.exports = router;
