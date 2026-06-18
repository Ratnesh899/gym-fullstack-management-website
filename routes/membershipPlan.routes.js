const express = require("express");
const controller = require("../controllers/membershipPlan.controller");

const router = express.Router();

router.get("/", controller.getAllPlans);

router.get("/:id", controller.getPlanById);

router.post("/", controller.createPlan);

router.put("/:id", controller.updatePlan);

router.delete("/:id", controller.deletePlan);

module.exports = router;
