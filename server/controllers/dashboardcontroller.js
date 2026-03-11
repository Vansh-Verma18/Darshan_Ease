const Booking = require("../models/Booking");
const Donation = require("../models/Donation");
const Temple = require("../models/Temple");
const Review = require("../models/Review");
const AuditLog = require("../models/AuditLog");

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const bookings = await Booking.find({ user: userId });

    const upcomingBooking = bookings.find(
      b => new Date(b.date) >= new Date()
    );

    const pastBookings = bookings.filter(
      b => new Date(b.date) < new Date()
    );

    const donations = await Donation.find({ user: userId });

    const totalDonations = donations.reduce(
      (sum, d) => sum + d.amount,
      0
    );

    res.json({
      upcomingBooking,
      pastBookings,
      totalDonations
    });

  } catch (error) {
    res.status(500).json({ message: "Dashboard error" });
  }
};

exports.getAdminStats = async (req, res) => {
  try {

    const [temples, bookings, donations, reviews, totalRevenue, auditLogs, topTemples] = await Promise.all([
      Temple.countDocuments(),
      Booking.countDocuments(),
      Donation.countDocuments({ paymentStatus: "paid" }),
      Review.countDocuments(),
      Donation.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      AuditLog.countDocuments(),
      Booking.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: "$templeName", bookings: { $sum: 1 } } },
        { $sort: { bookings: -1 } },
        { $limit: 5 }
      ])
    ]);

    res.json({
      temples,
      bookings,
      donations,
      reviews,
      auditLogs,
      totalRevenue: totalRevenue[0]?.total || 0,
      topTemples,
    });

  } catch (error) {
    console.error("Admin Stats Error:", error);
    res.status(500).json({ message: "Error fetching admin stats" });
  }
};