const express = require("express");
const controller = require("../controllers/memberMembership.controller");

const router = express.Router({ mergeParams: true });

router.get("/", controller.getMemberMemberships);

router.post("/", controller.assignPlan);

router.put("/:id", controller.updateMembership);

module.exports = router;
