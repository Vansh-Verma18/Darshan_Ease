const Temple = require("../models/Temple");
const Review = require("../models/Review");

// ================= IMAGE MAPPING =================
const templeImageMap = {
  "Tirupati Balaji": "/images/tirupati.jpg",
  "Kashi Vishwanath": "/images/kashi.jpg",
  "Vaishno Devi": "/images/vaishnodevi.jpg",
  "Somnath Temple": "/images/Somanath.jpg",
  "Golden Temple": "/images/goldentemple.jpg",
  "Jagannath Temple": "/images/jagannath.jpg",
  "Kedarnath Temple": "/images/kedarnath.jpg",
  "Badrinath Temple": "/images/badrinath.jpg",
  "Dwarkadhish Temple": "/images/Dwarkadish.jpg",
  "Tirumala Temple": "/images/tirumala.jpg"
};

const normalizeTemple = (temple) => {
  const fallbackImage = temple.image || templeImageMap[temple.name] || "/images/placeholder.jpg";
  const images = Array.isArray(temple.images) && temple.images.length > 0
    ? temple.images
    : fallbackImage
    ? [fallbackImage]
    : [];

  return {
    _id: temple._id,
    name: temple.name,
    location: temple.location || "",
    description: temple.description || "",
    image: images[0] || fallbackImage,
    images,
    openTime: temple.openTime || "",
    closeTime: temple.closeTime || "",
    normalCost: temple.normalCost || 0,
    vipCost: temple.vipCost || 0
  };
};

// ================= GET ALL TEMPLES =================
exports.getTemples = async (req, res) => {
  try {
    const { search = "", location = "", sort = "name-asc", page = 1, limit = 6 } = req.query;

    const query = {};

    if (search.trim()) {
      query.name = { $regex: search.trim(), $options: "i" };
    }

    if (location.trim()) {
      query.location = { $regex: location.trim(), $options: "i" };
    }

    const sortMap = {
      "name-asc": { name: 1 },
      "name-desc": { name: -1 },
      "price-asc": { normalCost: 1 },
      "price-desc": { normalCost: -1 },
    };

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageSize = Math.max(Number(limit) || 6, 1);
    const skip = (currentPage - 1) * pageSize;

    const [temples, total] = await Promise.all([
      Temple.find(query)
        .sort(sortMap[sort] || sortMap["name-asc"])
        .skip(skip)
        .limit(pageSize),
      Temple.countDocuments(query),
    ]);

    // Ensure safe data before sending
    const cleanedTemples = temples
      .filter(t => t && t.name)
      .map(normalizeTemple);

    res.json({
      temples: cleanedTemples,
      pagination: {
        total,
        page: currentPage,
        totalPages: Math.ceil(total / pageSize),
        limit: pageSize,
      },
    });

  } catch (error) {
    console.error("GET TEMPLES ERROR:", error);
    res.status(500).json({ message: "Error fetching temples" });
  }
};


// ================= ADD TEMPLE =================
exports.addTemple = async (req, res) => {
  try {

    // Auto-assign image if not provided
    let image = req.body.image || templeImageMap[req.body.name] || "";
    const images = req.body.images && Array.isArray(req.body.images)
      ? req.body.images
      : image
      ? [image]
      : [];

    const temple = new Temple({
      name: req.body.name,
      location: req.body.location,
      image: image,
      images,
      description: req.body.description,
      openTime: req.body.openTime,
      closeTime: req.body.closeTime,
      normalCost: req.body.normalCost,
      vipCost: req.body.vipCost
    });

    const savedTemple = await temple.save();

    res.status(201).json(savedTemple);

  } catch (error) {
    console.error("ADD TEMPLE ERROR:", error);
    res.status(500).json({ message: "Error adding temple" });
  }
};


// ================= UPDATE TEMPLE =================
exports.updateTemple = async (req, res) => {
  try {

    const temple = await Temple.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!temple) {
      return res.status(404).json({ message: "Temple not found" });
    }

    // Apply image mapping if image is empty
    const responseTemple = normalizeTemple(temple);

    res.json(responseTemple);

  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(500).json({ message: "Error updating temple" });
  }
};


// ================= DELETE TEMPLE =================
exports.deleteTemple = async (req, res) => {
  try {

    const temple = await Temple.findByIdAndDelete(req.params.id);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found" });
    }

    res.json({ message: "Temple deleted successfully" });

  } catch (error) {
    console.error("DELETE ERROR:", error);
    res.status(500).json({ message: "Error deleting temple" });
  }
};

exports.getTempleById = async (req, res) => {
  try {
    const temple = await Temple.findById(req.params.id);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found" });
    }

    const reviews = await Review.find({ temple: temple._id })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.json({
      ...normalizeTemple(temple),
      reviews,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching temple details" });
  }
};