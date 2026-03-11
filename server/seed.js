const mongoose = require("mongoose");
require("dotenv").config();
const bcrypt = require("bcryptjs");

const Temple = require("./models/Temple");
const User = require("./models/User");
const Booking = require("./models/Booking");
const Donation = require("./models/Donation");
const Review = require("./models/Review");
const AuditLog = require("./models/AuditLog");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/darshanEase";

const temples = [
  {
    name: "Tirupati Balaji",
    location: "Tirupati, Andhra Pradesh",
    image: "/images/tirupati.jpg",
    description: "Famous temple dedicated to Lord Venkateswara in Andhra Pradesh.",
    openTime: "6:00 AM",
    closeTime: "9:00 PM",
    normalCost: 100,
    vipCost: 500
  },
  {
    name: "Kashi Vishwanath",
    location: "Varanasi, Uttar Pradesh",
    image: "/images/kashi.jpg",
    description: "One of the 12 Jyotirlinga temples in Varanasi.",
    openTime: "5:00 AM",
    closeTime: "11:00 PM",
    normalCost: 50,
    vipCost: 300
  },
  {
    name: "Vaishno Devi",
    location: "Katra, Jammu & Kashmir",
    image: "/images/vaishnodevi.jpg",
    description: "Sacred cave temple dedicated to Goddess Vaishno Devi.",
    openTime: "6:00 AM",
    closeTime: "8:00 PM",
    normalCost: 200,
    vipCost: 600
  },
  {
    name: "Somnath Temple",
    location: "Somnath, Gujarat",
    image: "/images/Somanath.jpg",
    description: "One of the 12 Jyotirlinga temples and a major pilgrimage site.",
    openTime: "6:00 AM",
    closeTime: "9:00 PM",
    normalCost: 0,
    vipCost: 200
  },
  {
    name: "Golden Temple",
    location: "Amritsar, Punjab",
    image: "/images/goldentemple.jpg",
    description: "holiest gurdwara and most important pilgrimage site of Sikhism.",
    openTime: "4:00 AM",
    closeTime: "10:00 PM",
    normalCost: 0,
    vipCost: 0
  },
  {
    name: "Jagannath Temple",
    location: "Puri, Odisha",
    image: "/images/jagannath.jpg",
    description: "One of the four dhams and one of the oldest stone temples in India.",
    openTime: "6:00 AM",
    closeTime: "10:00 PM",
    normalCost: 100,
    vipCost: 500
  },
  {
    name: "Kedarnath Temple",
    location: "Kedarnath, Uttarakhand",
    image: "/images/kedarnath.jpg",
    description: "One of the most sacred Hindu pilgrimage sites and one of the 12 Jyotirlingas.",
    openTime: "6:00 AM",
    closeTime: "9:00 PM",
    normalCost: 300,
    vipCost: 800
  },
  {
    name: "Badrinath Temple",
    location: "Badrinath, Uttarakhand",
    image: "/images/badrinath.jpg",
    description: "One of the four holy dhams and dedicated to Lord Vishnu.",
    openTime: "6:00 AM",
    closeTime: "9:00 PM",
    normalCost: 250,
    vipCost: 700
  },
  {
    name: "Dwarkadhish Temple",
    location: "Dwarka, Gujarat",
    image: "/images/Dwarkadish.jpg",
    description: "One of the four dhams dedicated to Lord Krishna.",
    openTime: "6:00 AM",
    closeTime: "9:30 PM",
    normalCost: 100,
    vipCost: 400
  },
  {
    name: "Tirumala Temple",
    location: "Tirupati, Andhra Pradesh",
    image: "/images/tirumala.jpg",
    description: "One of the most visited Hindu temples in the world.",
    openTime: "6:00 AM",
    closeTime: "9:00 PM",
    normalCost: 150,
    vipCost: 550
  }
];

const demoUsers = [
  {
    name: "Admin Demo",
    email: "admin@darshanease.com",
    password: "Admin@123",
    role: "admin"
  },
  {
    name: "Riya Sharma",
    email: "riya@darshanease.com",
    password: "User@123",
    role: "user"
  },
  {
    name: "Arjun Mehta",
    email: "arjun@darshanease.com",
    password: "User@123",
    role: "user"
  },
  {
    name: "Temple Organizer",
    email: "organizer@darshanease.com",
    password: "Organizer@123",
    role: "organizer"
  }
];

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function seedUsers() {
  const existingUsers = await User.find({ email: { $in: demoUsers.map((user) => user.email) } });
  const existingEmails = new Set(existingUsers.map((user) => user.email));

  const usersToCreate = [];

  for (const user of demoUsers) {
    if (!existingEmails.has(user.email)) {
      usersToCreate.push({
        ...user,
        password: await bcrypt.hash(user.password, 10)
      });
    }
  }

  if (usersToCreate.length) {
    await User.insertMany(usersToCreate);
  }

  return User.find({ email: { $in: demoUsers.map((user) => user.email) } });
}

async function updateTempleRatings() {
  const ratingSummary = await Review.aggregate([
    {
      $group: {
        _id: "$temple",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 }
      }
    }
  ]);

  for (const summary of ratingSummary) {
    await Temple.findByIdAndUpdate(summary._id, {
      averageRating: Number(summary.averageRating.toFixed(1)),
      reviewCount: summary.reviewCount
    });
  }
}

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected");

    const templeOperations = temples.map((temple) => ({
      updateOne: {
        filter: { name: temple.name },
        update: { $set: temple },
        upsert: true
      }
    }));

    await Temple.bulkWrite(templeOperations);
    const seededTemples = await Temple.find({ name: { $in: temples.map((temple) => temple.name) } }).sort({ name: 1 });
    console.log(`✅ Ensured ${seededTemples.length} temples are available`);

    const users = await seedUsers();
    console.log(`✅ Ensured ${users.length} demo users are available`);

    const adminUser = users.find((user) => user.role === "admin");
    const regularUsers = users.filter((user) => user.role === "user");

    const existingBookings = await Booking.countDocuments();
    if (!existingBookings && seededTemples.length >= 4 && regularUsers.length >= 2) {
      await Booking.insertMany([
        {
          user: regularUsers[0]._id,
          templeId: seededTemples[0]._id,
          templeName: seededTemples[0].name,
          templeLocation: seededTemples[0].location,
          date: addDays(2),
          slot: "6:00 AM - 7:00 AM",
          status: "confirmed",
          ticketCode: "DEMO-TKT-1001",
          seatsReserved: 2,
          devoteeDetails: [
            { name: "Riya Sharma", age: 28, gender: "Female" },
            { name: "Kabir Sharma", age: 32, gender: "Male" }
          ]
        },
        {
          user: regularUsers[0]._id,
          templeId: seededTemples[1]._id,
          templeName: seededTemples[1].name,
          templeLocation: seededTemples[1].location,
          date: addDays(5),
          slot: "8:00 AM - 9:00 AM",
          status: "confirmed",
          ticketCode: "DEMO-TKT-1002",
          seatsReserved: 3,
          devoteeDetails: [
            { name: "Riya Sharma", age: 28, gender: "Female" },
            { name: "Neha Sharma", age: 55, gender: "Female" },
            { name: "Anay Sharma", age: 9, gender: "Male" }
          ]
        },
        {
          user: regularUsers[1]._id,
          templeId: seededTemples[2]._id,
          templeName: seededTemples[2].name,
          templeLocation: seededTemples[2].location,
          date: addDays(-4),
          slot: "7:00 AM - 8:00 AM",
          status: "completed",
          ticketCode: "DEMO-TKT-1003",
          seatsReserved: 1,
          devoteeDetails: [
            { name: "Arjun Mehta", age: 31, gender: "Male" }
          ]
        },
        {
          user: regularUsers[1]._id,
          templeId: seededTemples[3]._id,
          templeName: seededTemples[3].name,
          templeLocation: seededTemples[3].location,
          date: addDays(7),
          slot: "5:00 PM - 6:00 PM",
          status: "confirmed",
          ticketCode: "DEMO-TKT-1004",
          seatsReserved: 2,
          devoteeDetails: [
            { name: "Arjun Mehta", age: 31, gender: "Male" },
            { name: "Meera Mehta", age: 27, gender: "Female" }
          ]
        }
      ]);
      console.log("✅ Seeded demo bookings");
    }

    const existingDonations = await Donation.countDocuments();
    if (!existingDonations && regularUsers.length >= 2) {
      await Donation.insertMany([
        {
          user: regularUsers[0]._id,
          amount: 1100,
          paymentStatus: "paid",
          paymentMethod: "UPI",
          transactionId: "DON-1001",
          receiptId: "RCPT-1001",
          date: addDays(-2)
        },
        {
          user: regularUsers[1]._id,
          amount: 501,
          paymentStatus: "paid",
          paymentMethod: "Card",
          transactionId: "DON-1002",
          receiptId: "RCPT-1002",
          date: addDays(-1)
        },
        {
          user: regularUsers[0]._id,
          amount: 251,
          paymentStatus: "paid",
          paymentMethod: "Net Banking",
          transactionId: "DON-1003",
          receiptId: "RCPT-1003",
          date: addDays(0)
        }
      ]);
      console.log("✅ Seeded demo donations");
    }

    const existingReviews = await Review.countDocuments();
    if (!existingReviews && seededTemples.length >= 3 && users.length >= 3) {
      await Review.insertMany([
        {
          user: regularUsers[0]._id,
          temple: seededTemples[0]._id,
          rating: 5,
          comment: "Fast darshan experience and clear slot updates."
        },
        {
          user: regularUsers[1]._id,
          temple: seededTemples[1]._id,
          rating: 4,
          comment: "Well managed crowd and smooth booking flow."
        },
        {
          user: adminUser._id,
          temple: seededTemples[2]._id,
          rating: 5,
          comment: "Excellent arrangements for devotees and families."
        }
      ]);
      await updateTempleRatings();
      console.log("✅ Seeded demo reviews");
    }

    const existingAuditLogs = await AuditLog.countDocuments();
    if (!existingAuditLogs && adminUser) {
      await AuditLog.insertMany([
        {
          actor: adminUser._id,
          action: "CREATE_TEMPLE",
          entityType: "Temple",
          entityId: String(seededTemples[0]._id),
          details: { name: seededTemples[0].name }
        },
        {
          actor: adminUser._id,
          action: "UPDATE_USER_ROLE",
          entityType: "User",
          entityId: String(regularUsers[0]._id),
          details: { email: regularUsers[0].email, role: regularUsers[0].role }
        },
        {
          actor: adminUser._id,
          action: "VIEW_DASHBOARD",
          entityType: "AdminDashboard",
          entityId: "overview",
          details: { generatedBy: adminUser.email }
        }
      ]);
      console.log("✅ Seeded demo audit logs");
    }

    console.log("\nDemo login credentials:");
    console.log("Admin  -> admin@darshanease.com / Admin@123");
    console.log("User   -> riya@darshanease.com / User@123");
    console.log("User   -> arjun@darshanease.com / User@123");
    console.log("Organizer -> organizer@darshanease.com / Organizer@123");

    mongoose.connection.close();
    console.log("✅ Database connection closed");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
