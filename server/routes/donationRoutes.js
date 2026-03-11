const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createDonation,
  getDonations
} = require("../controllers/donationController");
const {
  createDonationPayment,
  verifyDonationPayment
} = require("../controllers/paymentController");

router.post("/", protect, createDonation);
router.post("/payment/create-order", protect, createDonationPayment);
router.post("/payment/verify", protect, verifyDonationPayment);
router.get("/", protect, getDonations);

module.exports = router;