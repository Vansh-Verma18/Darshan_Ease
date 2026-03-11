const mongoose = require("mongoose");

const templeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  location: {
    type: String,
    required: true
  },

  image: {
    type: String,
    default: ""
  },

  images: {
    type: [String],
    default: []
  },

  description: {
    type: String,
    default: ""
  },

  openTime: {
    type: String,
    default: "6:00 AM"
  },

  closeTime: {
    type: String,
    default: "8:00 PM"
  },

  normalCost: {
    type: Number,
    default: 0
  },

  vipCost: {
    type: Number,
    default: 0
  },

  averageRating: {
    type: Number,
    default: 0
  },

  reviewCount: {
    type: Number,
    default: 0
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("Temple", templeSchema);