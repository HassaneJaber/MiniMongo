const router = require("express").Router();
const {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  deleteBooking,
  getBookingStats, // 👈 NEW (aggregation)
} = require("../controllers/bookingController");

// ======================
// 📊 Booking stats (Aggregation)
// ======================
router.get("/stats", getBookingStats);

// ======================
// CRUD routes
// ======================
router.post("/", createBooking);
router.get("/", getBookings);
router.get("/:id", getBookingById);
router.patch("/:id/status", updateBookingStatus);
router.delete("/:id", deleteBooking);

module.exports = router;
