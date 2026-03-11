const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createBooking,
  getAvailableSlots,
  getBookings,
  getBookingById,
  cancelBooking
} = require("../controllers/bookingController");

router.get("/availability", getAvailableSlots);
router.post("/", protect, createBooking);
router.get("/", protect, getBookings);
router.patch("/:id/cancel", protect, cancelBooking);
router.get("/:id", protect, getBookingById);

module.exports = router;

// const express = require("express");

// const router = express.Router();

// const {
//   createBooking,
//   getBookings
// } = require("../controllers/bookingController");

// router.post("/", createBooking);

// router.get("/", getBookings);

// module.exports = router;



// const express = require("express");

// const router = express.Router();

// const {createBooking} = require("../controllers/bookingController");

// router.post("/create",createBooking);

// module.exports = router;