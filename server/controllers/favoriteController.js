const User = require("../models/User");

exports.getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("favoriteTemples");
    res.json(user?.favoriteTemples || []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load favorites" });
  }
};

exports.toggleFavoriteTemple = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const templeId = req.params.id;
    const isFavorite = user.favoriteTemples.some(
      (favoriteId) => favoriteId.toString() === templeId
    );

    user.favoriteTemples = isFavorite
      ? user.favoriteTemples.filter((favoriteId) => favoriteId.toString() !== templeId)
      : [...user.favoriteTemples, templeId];

    await user.save();

    res.json({
      message: isFavorite ? "Removed from favorites" : "Added to favorites",
      isFavorite: !isFavorite,
      favorites: user.favoriteTemples,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update favorite" });
  }
};