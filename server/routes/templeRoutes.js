const express = require("express");
const router = express.Router();

const {
  getTemples,
  getTempleById,
  addTemple,
  updateTemple,
  deleteTemple
} = require("../controllers/templeController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { getTempleReviews, addOrUpdateReview } = require("../controllers/reviewController");
const { toggleFavoriteTemple } = require("../controllers/favoriteController");

/* GET ALL TEMPLES */
router.get("/", getTemples);
router.get("/:id", getTempleById);
router.get("/:id/reviews", getTempleReviews);
router.post("/:id/reviews", protect, addOrUpdateReview);
router.patch("/:id/favorite", protect, toggleFavoriteTemple);

/* ADD TEMPLE */
router.post("/", protect, authorizeRoles("admin"), addTemple);

/* UPDATE TEMPLE */
router.put("/:id", protect, authorizeRoles("admin"), updateTemple);

/* DELETE TEMPLE */
router.delete("/:id", protect, authorizeRoles("admin"), deleteTemple);

module.exports = router;