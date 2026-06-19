const express = require("express");
const controller = require("../controllers/gym.controller");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.get("/", authenticate, authorize("super_admin"), controller.getAllGyms);
router.get("/:id", authenticate, controller.getGymById);
router.post("/", authenticate, authorize("super_admin"), controller.createGym);
router.put("/:id", authenticate, authorize("super_admin", "admin"), controller.updateGym);
router.delete("/:id", authenticate, authorize("super_admin"), controller.deleteGym);

module.exports = router;
