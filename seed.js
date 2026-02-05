require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const User = require("./models/User");
const Package = require("./models/Package");
const Booking = require("./models/Booking");
const Review = require("./models/Review");

const run = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Package.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const users = await User.insertMany([
    { name: "Hassane", email: "hassane@example.com", role: "user" },
    { name: "Agent One", email: "agent@example.com", role: "agent" },
  ]);

  const packages = await Package.insertMany([
    { title: "Beirut Weekend", destination: "Beirut", price: 200, days: 2, description: "City tour + food." },
    { title: "Byblos Escape", destination: "Byblos", price: 350, days: 3, description: "Sea + history." },
  ]);

  const booking = await Booking.create({
    user: users[0]._id,
    package: packages[0]._id,
    travelDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    peopleCount: 2,
  });

  await Review.create({
    user: users[0]._id,
    package: packages[0]._id,
    rating: 5,
    comment: "Amazing trip!",
  });

  console.log("Seed complete ✅");
  console.log("Booking created:", booking._id.toString());

  await mongoose.connection.close();
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
