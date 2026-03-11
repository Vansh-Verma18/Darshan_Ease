const mongoose = require("mongoose");

const devoteeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 1,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Male",
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  templeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Temple",
  },
  darshanSlotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "DarshanSlot",
  },
  templeName: {
    type: String,
    required: true,
    trim: true,
  },
  templeLocation: {
    type: String,
    default: "",
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  slot: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ["confirmed", "cancelled", "completed"],
    default: "confirmed",
  },
  ticketCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  devoteeDetails: {
    type: [devoteeSchema],
    default: [],
  },
  seatsReserved: {
    type: Number,
    min: 1,
    default: 1,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model("Booking",bookingSchema);

// const mongoose = require("mongoose");

// const bookingSchema = new mongoose.Schema({

//   temple:{
//     type:String,
//     required:true
//   },

//   slot:{
//     type:String,
//     required:true
//   },

//   userEmail:{
//     type:String,
//     required:true
//   },

//   bookingDate:{
//     type:Date,
//     default:Date.now
//   }

// });

// module.exports = mongoose.model("Booking", bookingSchema);