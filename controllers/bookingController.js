const Booking = require("../models/Booking");

// ======================
// CREATE booking
// ======================
exports.createBooking = async (req, res, next) => {
  try {
    const booking = await Booking.create(req.body);
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

// ======================
// GET all bookings
// ======================
exports.getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email role")
      .populate("package", "title destination price days")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

// ======================
// GET booking by ID
// ======================
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("user", "name email role")
      .populate("package", "title destination price days");

    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

// ======================
// UPDATE booking status
// (updates embedded history)
// ======================
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowed = ["pending", "approved", "rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Update status
    booking.status = status;

    // Push to embedded history (NoSQL feature)
    booking.statusHistory.push({ status });

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate("user", "name email role")
      .populate("package", "title destination price days");

    res.json(populatedBooking);
  } catch (err) {
    next(err);
  }
};

// ======================
// DELETE booking
// ======================
exports.deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json({ message: "Booking deleted ✅" });
  } catch (err) {
    next(err);
  }
};

// ======================
// 📊 BOOKING STATS (AGGREGATION)
// ======================
exports.getBookingStats = async (req, res, next) => {
  try {
    const stats = await Booking.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json(stats);
  } catch (err) {
    next(err);
  }
};
