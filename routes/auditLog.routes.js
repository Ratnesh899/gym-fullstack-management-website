const express = require("express");
const controller = require("../controllers/auditLog.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.get("/", authenticate, authorize("super_admin", "admin"), controller.getAuditLogs);

module.exports = router;
