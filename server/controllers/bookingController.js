const Booking = require("../models/Booking");
const Temple = require("../models/Temple");
const DarshanSlot = require("../models/DarshanSlot");
const logAudit = require("../utils/auditLogger");
const {
  ensureDarshanSlotsForDate,
  normalizeDateOnly,
  serializeDarshanSlot,
} = require("../utils/darshanSlotService");

const normalizeBooking = (booking) => ({
  _id: booking._id,
  user: booking.user,
  templeId: booking.templeId,
  darshanSlotId: booking.darshanSlotId,
  templeName:
    booking.templeName ||
    booking.templeId?.name ||
    booking.temple ||
    "Temple",
  templeLocation:
    booking.templeLocation ||
    booking.templeId?.location ||
    "",
  date: booking.date,
  slot: booking.slot,
  status: booking.status || "confirmed",
  ticketCode: booking.ticketCode,
  devoteeDetails: booking.devoteeDetails || [],
  seatsReserved: booking.seatsReserved || booking.devoteeDetails?.length || 1,
  createdAt: booking.createdAt,
  updatedAt: booking.updatedAt,
});

const isValidFutureDate = (dateValue) => {
  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  parsedDate.setHours(0, 0, 0, 0);

  return parsedDate >= today;
};

const createTicketCode = () => {
  return `DE-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;
};

const findTempleForBooking = async ({ templeId, temple }) => {
  if (templeId) {
    return Temple.findById(templeId);
  }

  if (temple) {
    return Temple.findOne({ name: temple });
  }

  return null;
};

// CREATE BOOKING
exports.createBooking = async (req, res) => {
  try {

    const { templeId, temple, date, slot, devotees = [] } = req.body;

    if (!temple || !date || !slot) {
      return res.status(400).json({
        message: "All fields required"
      });
    }

    if (!isValidFutureDate(date)) {
      return res.status(400).json({
        message: "Please choose a valid visit date"
      });
    }

    if (!Array.isArray(devotees) || devotees.length === 0) {
      return res.status(400).json({
        message: "Add at least one devotee"
      });
    }

    const cleanedDevotees = devotees
      .map((devotee) => ({
        name: devotee.name?.trim(),
        age: Number(devotee.age),
        gender: devotee.gender || "Male",
      }))
      .filter((devotee) => devotee.name && devotee.age > 0);

    if (cleanedDevotees.length === 0) {
      return res.status(400).json({
        message: "Add valid devotee details"
      });
    }

    const matchedTemple = await findTempleForBooking({ templeId, temple });

    if (!matchedTemple) {
      return res.status(404).json({
        message: "Temple not found"
      });
    }

    const normalizedDate = normalizeDateOnly(date);

    if (!normalizedDate) {
      return res.status(400).json({
        message: "Please choose a valid visit date"
      });
    }

    await ensureDarshanSlotsForDate(matchedTemple, normalizedDate);

    const seatsRequested = cleanedDevotees.length;

    const reservedSlot = await DarshanSlot.findOneAndUpdate(
      {
        temple: matchedTemple._id,
        date: normalizedDate,
        label: slot,
        status: "active",
        $expr: {
          $lte: [
            { $add: ["$bookedCount", seatsRequested] },
            "$maxCapacity",
          ],
        },
      },
      {
        $inc: { bookedCount: seatsRequested },
      },
      {
        new: true,
      }
    );

    if (!reservedSlot) {
      return res.status(400).json({
        message: "Selected darshan slot is full or unavailable"
      });
    }

    let booking;

    try {
      booking = await Booking.create({
        user: req.user.id,
        templeId: matchedTemple._id,
        darshanSlotId: reservedSlot._id,
        templeName: matchedTemple.name || temple,
        templeLocation: matchedTemple.location || "",
        date: normalizedDate,
        slot,
        status: "confirmed",
        ticketCode: createTicketCode(),
        devoteeDetails: cleanedDevotees,
        seatsReserved: seatsRequested
      });
    } catch (bookingError) {
      await DarshanSlot.findByIdAndUpdate(reservedSlot._id, {
        $inc: { bookedCount: -seatsRequested },
      });
      throw bookingError;
    }

    res.status(201).json({
      message: "Booking Saved",
      booking: normalizeBooking(booking)
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Booking Failed"
    });
  }
};

exports.getAvailableSlots = async (req, res) => {
  try {
    const { templeId, date } = req.query;

    if (!templeId || !date) {
      return res.status(400).json({ message: "Temple and date are required" });
    }

    const temple = await Temple.findById(templeId);

    if (!temple) {
      return res.status(404).json({ message: "Temple not found" });
    }

    const slots = await ensureDarshanSlotsForDate(temple, date);

    res.json({
      templeId: temple._id,
      date: normalizeDateOnly(date),
      slots: slots.map(serializeDarshanSlot),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load darshan slot availability" });
  }
};


// GET BOOKINGS
exports.getBookings = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Please login again." });
    }

    let bookings;

if (req.user.role === "admin") {
  bookings = await Booking.find()
    .populate("user", "name")
    .populate("darshanSlotId", "label maxCapacity bookedCount status")
    .populate("templeId", "name location");
} else {
  bookings = await Booking.find({ user: req.user.id })
    .populate("user", "name")
    .populate("darshanSlotId", "label maxCapacity bookedCount status")
    .populate("templeId", "name location");
}

    const normalizedBookings = bookings
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
      .map(normalizeBooking);

    res.json(normalizedBookings);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching bookings"
    });
  }
};


// GET BOOKING BY ID
exports.getBookingById = async (req, res) => {
  try {

    const booking = await Booking.findById(req.params.id)
      .populate("user", "name email")
      .populate("darshanSlotId", "label maxCapacity bookedCount status")
      .populate("templeId", "name location");

    if (!booking) {
      return res.status(404).json({
        message: "Ticket not found"
      });
    }

    const canViewBooking =
      req.user.role === "admin" ||
      booking.user?._id?.toString() === req.user.id ||
      booking.user?.toString() === req.user.id;

    if (!canViewBooking) {
      return res.status(403).json({ message: "Not authorized to view this booking" });
    }

    res.json(normalizeBooking(booking));
  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const canModify =
      req.user.role === "admin" ||
      booking.user.toString() === req.user.id;

    if (!canModify) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();

    if (booking.darshanSlotId && booking.seatsReserved > 0) {
      const darshanSlot = await DarshanSlot.findById(booking.darshanSlotId);

      if (darshanSlot) {
        darshanSlot.bookedCount = Math.max(
          darshanSlot.bookedCount - booking.seatsReserved,
          0
        );
        await darshanSlot.save();
      }
    }

    await logAudit({
      actor: req.user._id || req.user.id,
      action: "booking.cancel",
      entityType: "Booking",
      entityId: booking._id.toString(),
      details: {
        templeName: booking.templeName,
        ticketCode: booking.ticketCode,
      },
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate("user", "name email")
      .populate("darshanSlotId", "label maxCapacity bookedCount status")
      .populate("templeId", "name location");

    res.json({
      message: "Booking cancelled successfully",
      booking: normalizeBooking(populatedBooking),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to cancel booking" });
  }
};

// const Booking = require("../models/Booking");


// // CREATE BOOKING

// exports.createBooking = async (req,res)=>{

// try{

// const { temple , date , slot } = req.body;

// if(!temple || !date || !slot){

// return res.status(400).json({

// message:"All fields required"

// });

// }

// const booking = await Booking.create({
// user: req.user.id,
// temple,
// date,
// slot

// });

// res.status(201).json({

// message:"Booking Saved",

// booking

// });

// }

// catch(error){

// console.log(error);

// res.status(500).json({

// message:"Booking Failed"

// });

// }

// };


// // GET BOOKINGS

// exports.getBookings = async (req, res) => {
//   try {
//     let bookings;

// <<<<<<< HEAD
//     if (req.user.role === "admin") {
//       bookings = await Booking.find()
//         .populate("user", "name")
//         .populate("temple", "name");
//     } else {
//       bookings = await Booking.find({ user: req.user.id })
//         .populate("user", "name")
//         .populate("temple", "name");
//     }
// =======
// if (req.user.role === "admin") {
//   bookings = await Booking.find()
//     .populate("user", "name")
//     .populate("temple", "name");
// } else {
//   bookings = await Booking.find({ user: req.user.id })
//     .populate("user", "name")
//     .populate("temple", "name");
// }
// >>>>>>> 06386ff7b538fd16cd281855a4fa49155fc65ac7

//     res.json(bookings);
//   } catch (error) {
//     res.status(500).json({ message: "Error fetching bookings" });
//   }
// };

// exports.getBookingById = async (req, res) => {
//   try {
//     const booking = await Booking.findById(req.params.id)
//       .populate("user", "name email");

//     if (!booking) {
//       return res.status(404).json({ message: "Ticket not found" });
//     }

//     res.json(booking);
//   } catch (error) {
//     res.status(500).json({ message: "Server error" });
//   }
// };



// const Booking = require("../models/Booking");


// // CREATE BOOKING
// exports.createBooking = async (req, res) => {

//   try {

//     const { temple, date, slot } = req.body;

//     const booking = await Booking.create({

//       temple,
//       date,
//       slot

//     });

//     res.status(201).json({
//       message: "Booking Successful",
//       booking
//     });

//   } catch (error) {

//     console.log("BOOKING ERROR:", error);

//     res.status(500).json({
//       message: "Booking failed"
//     });

//   }

// };


// // GET BOOKINGS

// exports.getBookings = async (req, res) => {

//   try {

//     const bookings = await Booking.find();

//     res.json(bookings);

//   } catch (error) {

//     res.status(500).json({
//       message: "Failed to fetch bookings"
//     });

//   }

// };



// exports.createBooking = async (req,res)=>{

// res.json({
// message:"Booking API working"
// });

// };

// exports.getBookings = async (req,res)=>{

// res.json([]);

// };



// const Booking = require("../models/Booking");

// exports.createBooking = async (req,res)=>{

// try{

// const booking = await Booking.create({

// user : req.body.user,
// temple : req.body.temple,
// date : req.body.date,
// slot : req.body.slot

// });

// res.status(201).json(booking);

// }catch(error){

// console.log(error);

// res.status(500).json({
// message:"Booking failed"
// });

// }

// };



// const Booking = require("../models/Booking");

// exports.createBooking = async(req,res)=>{

//  try{

//    const {temple,slot,userEmail} = req.body;

//    const booking = new Booking({
//      temple,
//      slot,
//      userEmail
//    });

//    await booking.save();

//    res.json({
//      message:"Booking Confirmed",
//      booking
//    });

//  }
//  catch(err){

//    res.status(500).json({error:err.message});

//  }

// };