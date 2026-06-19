const express = require("express");
const controller = require("../controllers/payment.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const { upiLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.get("/", authenticate, controller.getAllPayments);

router.get("/:id", authenticate, controller.getPaymentById);

router.get("/:id/status", authenticate, controller.getPaymentStatus);

router.post("/", authenticate, controller.createPayment);

router.post("/upi", authenticate, upiLimiter, controller.createUpiPayment);

router.post("/:id/submit-transaction", authenticate, controller.submitUpiTransactionId);

router.put("/:id/verify", authenticate, authorize("admin"), controller.verifyUpiPayment);

router.put("/:id/admin-update", authenticate, authorize("admin"), controller.adminUpdatePayment);

router.post("/:id/mark-paid", authenticate, authorize("admin"), controller.markAsPaid);

router.put("/:id", authenticate, controller.updatePayment);

router.delete("/:id", authenticate, controller.deletePayment);

module.exports = router;
