const router = require("express").Router();
const validate = require("../../middleware/validate");
const { authenticate } = require("../../middleware/auth.middleware");
const { authLimiter } = require("../../middleware/rateLimiter");
const { loginSchema, changePasswordSchema } = require("./auth.validation");
const controller = require("./auth.controller");

router.post("/login", authLimiter, validate(loginSchema), controller.login);
router.post("/refresh", authLimiter, controller.refresh);
router.post("/logout", controller.logout);
router.get("/me", authenticate, controller.me);
router.post("/change-password", authenticate, validate(changePasswordSchema), controller.changePassword);

module.exports = router;
