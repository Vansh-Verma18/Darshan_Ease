const express = require("express");
const router = express.Router();

const { getDashboard, getAdminStats } = require("../controllers/dashboardController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.get("/", protect, getDashboard);
router.get("/stats", protect, authorizeRoles("admin"), getAdminStats);

module.exports = router;