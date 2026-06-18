const express = require("express");
const controller = require("../controllers/attendance.controller");

const router = express.Router();

router.get("/member/:memberId", controller.getMemberAttendance);

router.post("/check-in", controller.checkIn);

router.put("/:id/check-out", controller.checkOut);

module.exports = router;
