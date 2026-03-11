const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const User = require("../models/User");
const Temple = require("../models/Temple");
const DarshanSlot = require("../models/DarshanSlot");
const fs = require("fs");
const logAudit = require("../utils/auditLogger");

router.use(protect);
router.use(authorizeRoles("admin"));

// Get all users
router.get("/users", async (req, res) => {
  const users = await User.find({}, "name email role");
  res.json(users);
});

router.patch("/users/:id/role", async (req, res) => {
  try {
    const { role } = req.body;

    if (!["user", "admin", "organizer"].includes(role)) {
      return res.status(400).json({ message: "Invalid role selected." });
    }

    if (req.user._id.toString() === req.params.id && role !== "admin") {
      return res.status(400).json({ message: "You cannot remove your own admin access." });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.role = role;
    await user.save();

    await logAudit({
      actor: req.user?._id,
      action: "user.role.update",
      entityType: "User",
      entityId: user._id.toString(),
      details: {
        email: user.email,
        role,
      },
    });

    res.json({
      message: "User role updated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update user role." });
  }
});

// Get all temples
router.get("/temples", async (req, res) => {
  const temples = await Temple.find();
  res.json(temples);
});


// Multer setup for image upload
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../images'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

const formatTemple = (temple) => ({
  _id: temple._id,
  name: temple.name,
  location: temple.location || "",
  description: temple.description || "",
  image: temple.image || (Array.isArray(temple.images) ? temple.images[0] : "") || "",
  images: Array.isArray(temple.images) && temple.images.length > 0
    ? temple.images
    : temple.image
    ? [temple.image]
    : [],
  openTime: temple.openTime || "",
  closeTime: temple.closeTime || "",
  normalCost: temple.normalCost || 0,
  vipCost: temple.vipCost || 0,
});

const deleteImageIfExists = (imagePath) => {
  if (!imagePath) {
    return;
  }

  const filePath = path.join(__dirname, "..", imagePath.replace(/^\//, ""));

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const deleteImagesIfExists = (imagePaths = []) => {
  imagePaths.forEach(deleteImageIfExists);
};

// Add new temple (with image upload)
router.post("/temples", upload.array('images', 10), async (req, res) => {
  try {
    const { name, location, description, openTime, closeTime, normalCost, vipCost } = req.body;

    if (!name || !location || !description) {
      return res.status(400).json({ message: "Name, location, and description are required." });
    }

    const uploadedImages = Array.isArray(req.files)
      ? req.files.map((file) => `/images/${file.filename}`)
      : [];

    const temple = await Temple.create({
      name,
      location,
      description,
      image: uploadedImages[0] || "",
      images: uploadedImages,
      openTime: openTime || "6:00 AM",
      closeTime: closeTime || "8:00 PM",
      normalCost: Number(normalCost || 0),
      vipCost: Number(vipCost || 0),
    });

    await logAudit({
      actor: req.user?._id,
      action: "temple.create",
      entityType: "Temple",
      entityId: temple._id.toString(),
      details: { name, location },
    });

    res.status(201).json(formatTemple(temple));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to add temple." });
  }
});

// Delete temple
router.delete("/temples/:id", async (req, res) => {
  try {
    const temple = await Temple.findByIdAndDelete(req.params.id);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found." });
    }

    deleteImagesIfExists(Array.isArray(temple.images) && temple.images.length > 0 ? temple.images : [temple.image]);
  await DarshanSlot.deleteMany({ temple: temple._id });

    await logAudit({
      actor: req.user?._id,
      action: "temple.delete",
      entityType: "Temple",
      entityId: temple._id.toString(),
      details: { name: temple.name },
    });

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete temple." });
  }
});

// Update temple (with optional image upload)
router.put("/temples/:id", upload.array('images', 10), async (req, res) => {
  try {
    const { name, location, description, openTime, closeTime, normalCost, vipCost } = req.body;
    const temple = await Temple.findById(req.params.id);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found." });
    }

    temple.name = name || temple.name;
    temple.location = location || temple.location;
    temple.description = description || temple.description;
    temple.openTime = openTime || temple.openTime;
    temple.closeTime = closeTime || temple.closeTime;
    temple.normalCost = Number(normalCost ?? temple.normalCost ?? 0);
    temple.vipCost = Number(vipCost ?? temple.vipCost ?? 0);

    if (Array.isArray(req.files) && req.files.length > 0) {
      const newImages = req.files.map((file) => `/images/${file.filename}`);
      const existingImages = Array.isArray(temple.images) && temple.images.length > 0
        ? temple.images
        : temple.image
        ? [temple.image]
        : [];

      temple.images = [...existingImages, ...newImages];
      temple.image = temple.images[0] || "";
    } else if ((!Array.isArray(temple.images) || temple.images.length === 0) && temple.image) {
      temple.images = [temple.image];
    }

    const updatedTemple = await temple.save();

    await logAudit({
      actor: req.user?._id,
      action: "temple.update",
      entityType: "Temple",
      entityId: updatedTemple._id.toString(),
      details: {
        name: updatedTemple.name,
        location: updatedTemple.location,
      },
    });

    res.json(formatTemple(updatedTemple));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update temple." });
  }
});

module.exports = router;
