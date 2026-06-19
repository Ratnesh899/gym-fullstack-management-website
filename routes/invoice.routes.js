const express = require("express");
const controller = require("../controllers/invoice.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.get("/", authenticate, controller.getAllInvoices);

router.get("/:id", authenticate, controller.getInvoiceById);

router.post("/", authenticate, controller.createInvoice);

router.post("/:id/mark-paid", authenticate, authorize("admin"), controller.markInvoicePaid);

router.put("/:id", authenticate, controller.updateInvoice);

router.delete("/:id", authenticate, controller.deleteInvoice);

module.exports = router;
