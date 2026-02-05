// server.js

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

// routes
const userRoutes = require("./routes/userRoutes");
const packageRoutes = require("./routes/packageRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();

// ======================
// Middleware
// ======================
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// ======================
// Serve frontend (optional)
// ======================
app.use(express.static(path.join(__dirname, "public")));

// ======================
// API Routes
// ======================
app.use("/api/users", userRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);

// ======================
// Root Route (IMPORTANT)
// ======================
app.get("/", (req, res) => {
  res.send("MongoDB Mini Demo Backend is running 🚀");
});

// ======================
// Health Check
// ======================
app.get("/api", (req, res) => {
  res.send("MongoDB Mini Demo API is running ✅");
});

// ======================
// Error Handler
// ======================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    message: err.message || "Server error",
  });
});

// ======================
// Start Server AFTER DB
// ======================
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
