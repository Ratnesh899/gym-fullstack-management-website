const express = require("express");
const controller = require("../controllers/paymentSettings.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.get("/", authenticate, controller.getPaymentSettings);
router.get("/:gymId", authenticate, controller.getPaymentSettings);
router.put("/", authenticate, authorize("super_admin", "admin"), controller.updatePaymentSettings);
router.put("/:gymId", authenticate, authorize("super_admin", "admin"), controller.updatePaymentSettings);

module.exports = router;
