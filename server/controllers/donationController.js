const Donation = require("../models/Donation");

exports.createDonation = async (req, res) => {
  try {
    const { amount } = req.body;

    const donation = await Donation.create({
      user: req.user.id,
      amount,
      paymentStatus: "paid",
      transactionId: `offline_${Date.now()}`
    });

    res.status(201).json(donation);
  } catch (error) {
    res.status(500).json({ message: "Error creating donation" });
  }
};

exports.getDonations = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const currentPage = Math.max(Number(page) || 1, 1);
    const pageSize = Math.max(Number(limit) || 10, 1);
    const skip = (currentPage - 1) * pageSize;
    
let donations;
let total;

if (req.user.role === "admin") {
  [donations, total] = await Promise.all([
    Donation.find().populate("user", "name").sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Donation.countDocuments()
  ]);
} else {
  [donations, total] = await Promise.all([
    Donation.find({ user: req.user.id }).populate("user", "name").sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Donation.countDocuments({ user: req.user.id })
  ]);
}

    res.json({
      donations,
      pagination: {
        total,
        page: currentPage,
        totalPages: Math.ceil(total / pageSize),
        limit: pageSize,
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching donations" });
  }
};