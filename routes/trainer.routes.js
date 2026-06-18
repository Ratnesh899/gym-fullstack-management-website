const express = require("express");
const controller = require("../controllers/trainer.controller");

const router = express.Router();

router.get("/", controller.getAllTrainers);

router.get("/:id/classes", controller.getTrainerClasses);

router.get("/:id", controller.getTrainerById);

router.post("/", controller.createTrainer);

router.put("/:id", controller.updateTrainer);

router.delete("/:id", controller.deleteTrainer);

module.exports = router;
