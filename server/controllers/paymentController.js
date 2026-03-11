const Donation = require("../models/Donation");

const createId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

exports.createDonationPayment = async (req, res) => {
  try {
    const { amount } = req.body;
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Enter a valid donation amount" });
    }

    const donation = await Donation.create({
      user: req.user.id,
      amount: numericAmount,
      paymentStatus: "pending",
      transactionId: createId("txn"),
      receiptId: createId("rcpt"),
    });

    res.status(201).json({
      message: "Payment order created",
      order: {
        donationId: donation._id,
        amount: donation.amount,
        transactionId: donation.transactionId,
        receiptId: donation.receiptId,
        provider: process.env.RAZORPAY_KEY_ID ? "razorpay-ready" : "mock-gateway",
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to start donation payment" });
  }
};

exports.verifyDonationPayment = async (req, res) => {
  try {
    const { donationId } = req.body;
    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({ message: "Donation order not found" });
    }

    if (donation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    donation.paymentStatus = "paid";
    await donation.save();

    res.json({ message: "Payment verified", donation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to verify donation payment" });
  }
};