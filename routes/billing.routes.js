const express = require("express");
const controller = require("../controllers/billing.controller");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/overview", authenticate, controller.getBillingOverview);

router.get("/revenue-by-plan", authenticate, controller.getRevenueByPlan);

router.get("/revenue-by-method", authenticate, controller.getRevenueByMethod);

router.get("/transactions", authenticate, controller.getRecentTransactions);

router.get("/due", authenticate, controller.getDuePayments);

router.get("/overdue", authenticate, controller.getOverdueInvoices);

module.exports = router;
