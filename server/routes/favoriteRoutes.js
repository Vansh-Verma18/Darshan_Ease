const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { getFavorites } = require("../controllers/favoriteController");

router.get("/", protect, getFavorites);

module.exports = router;