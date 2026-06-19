const express = require("express");
const controller = require("../controllers/market.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const { apiLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.get("/gyms", authenticate, authorize("admin"), controller.getAllCompetitors);
router.get("/gyms/:id", authenticate, authorize("admin"), controller.getCompetitorById);
router.post("/gyms", authenticate, authorize("admin"), controller.createCompetitor);
router.put("/gyms/:id", authenticate, authorize("admin"), controller.updateCompetitor);
router.delete("/gyms/:id", authenticate, authorize("admin"), controller.deleteCompetitor);
router.post("/search-places", authenticate, authorize("admin"), apiLimiter, controller.searchNearbyPlaces);
router.post("/analyze-pricing", authenticate, authorize("admin"), apiLimiter, controller.analyzePricing);
router.get("/summary", authenticate, authorize("admin"), controller.getMarketSummary);

module.exports = router;
