const Review = require("../models/Review");
const Temple = require("../models/Temple");

const refreshTempleRating = async (templeId) => {
  const reviews = await Review.find({ temple: templeId });
  const reviewCount = reviews.length;
  const averageRating =
    reviewCount === 0
      ? 0
      : reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount;

  await Temple.findByIdAndUpdate(templeId, {
    averageRating: Number(averageRating.toFixed(1)),
    reviewCount,
  });
};

exports.getTempleReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ temple: req.params.id })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
};

exports.addOrUpdateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const temple = await Temple.findById(req.params.id);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found" });
    }

    const review = await Review.findOneAndUpdate(
      { temple: req.params.id, user: req.user.id },
      {
        temple: req.params.id,
        user: req.user.id,
        rating: Number(rating),
        comment: comment?.trim() || "",
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).populate("user", "name");

    await refreshTempleRating(req.params.id);

    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save review" });
  }
};