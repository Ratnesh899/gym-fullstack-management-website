const express = require("express");
const controller = require("../controllers/coupon.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.post("/validate", authenticate, controller.validateCoupon);
router.get("/", authenticate, controller.getAllCoupons);
router.get("/:id", authenticate, controller.getCouponById);
router.post("/", authenticate, authorize("admin"), controller.createCoupon);
router.put("/:id", authenticate, authorize("admin"), controller.updateCoupon);
router.delete("/:id", authenticate, authorize("admin"), controller.deleteCoupon);

module.exports = router;
