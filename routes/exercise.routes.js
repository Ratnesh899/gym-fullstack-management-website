const express = require("express");
const controller = require("../controllers/exercise.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.get("/muscle-groups", authenticate, controller.getMuscleGroups);
router.get("/categories", authenticate, controller.getCategories);
router.get("/difficulties", authenticate, controller.getDifficulties);
router.get("/equipment", authenticate, controller.getEquipmentList);
router.get("/", authenticate, controller.getAllExercises);
router.get("/:id", authenticate, controller.getExerciseById);
router.post("/", authenticate, authorize("admin"), controller.createExercise);
router.put("/:id", authenticate, authorize("admin"), controller.updateExercise);
router.delete("/:id", authenticate, authorize("admin"), controller.deleteExercise);

module.exports = router;
