const express = require("express");
const controller = require("../controllers/notification.controller");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, controller.getUserNotifications);
router.post("/", authenticate, controller.createNotification);
router.put("/read-all", authenticate, controller.markAllAsRead);
router.put("/:id/read", authenticate, controller.markAsRead);
router.delete("/:id", authenticate, controller.deleteNotification);

module.exports = router;
