const express = require("express");
const controller = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/register", authLimiter, controller.register);
router.post("/login", authLimiter, controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);
router.post("/forgot-password", authLimiter, controller.forgotPassword);
router.post("/reset-password", authLimiter, controller.resetPassword);
router.post("/verify-email", controller.verifyEmail);
router.get("/me", controller.getMe);
router.put("/profile", authenticate, controller.updateProfile);
router.get("/gyms", controller.getUserGyms);

module.exports = router;
