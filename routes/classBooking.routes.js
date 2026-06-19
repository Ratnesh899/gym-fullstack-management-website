const express = require("express");
const controller = require("../controllers/classBooking.controller");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, controller.getClassBookings);
router.post("/", authenticate, controller.createBooking);
router.put("/:id/cancel", authenticate, controller.cancelBooking);
router.delete("/:id", authenticate, controller.deleteBooking);

module.exports = router;
