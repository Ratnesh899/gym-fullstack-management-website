const express = require("express");
const rateLimit = require("express-rate-limit");
const controller = require("../controllers/ai.controller");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: "Too many AI requests. Please wait before trying again." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/diet-plan", authenticate, aiLimiter, controller.getDietPlan);
router.post("/chat", authenticate, aiLimiter, controller.fitnessChat);
router.post("/exercise-info", authenticate, aiLimiter, controller.getExerciseInfo);
router.post("/progress-analysis", authenticate, aiLimiter, controller.getProgressAnalysis);

module.exports = router;
