const Package = require("../models/Package");

// ======================
// CREATE package
// ======================
exports.createPackage = async (req, res, next) => {
  try {
    const pkg = await Package.create(req.body);
    res.status(201).json(pkg);
  } catch (err) {
    next(err);
  }
};

// ======================
// GET packages (NoSQL FLEXIBLE SEARCH)
// ======================
exports.getPackages = async (req, res, next) => {
  try {
    const {
      destination,
      seasonalOffer,
      tag,
      guideLanguage,
      hotelStars,
      maxPrice,
      minDays,
    } = req.query;

    const filter = {};

    // 🔍 Destination (case-insensitive search)
    if (destination) {
      filter.destination = { $regex: destination, $options: "i" };
    }

    // 🌟 Seasonal offer (optional field)
    if (seasonalOffer === "true") {
      filter.seasonalOffer = true;
    }

    // 🏷 Tags (array field, may not exist)
    if (tag) {
      filter.tags = tag;
    }

    // 🧠 Extras (optional nested object)
    if (guideLanguage) {
      filter["extras.guideLanguage"] = {
        $regex: guideLanguage,
        $options: "i",
      };
    }

    if (hotelStars) {
      filter["extras.hotelStars"] = Number(hotelStars);
    }

    // 💰 Price filter
    if (maxPrice) {
      filter.price = { $lte: Number(maxPrice) };
    }

    // 📅 Duration filter
    if (minDays) {
      filter.days = { $gte: Number(minDays) };
    }

    const packages = await Package.find(filter).sort({ createdAt: -1 });
    res.json(packages);
  } catch (err) {
    next(err);
  }
};

// ======================
// GET package by ID
// ======================
exports.getPackageById = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) return res.status(404).json({ message: "Package not found" });
    res.json(pkg);
  } catch (err) {
    next(err);
  }
};

// ======================
// UPDATE package
// ======================
exports.updatePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!pkg) return res.status(404).json({ message: "Package not found" });
    res.json(pkg);
  } catch (err) {
    next(err);
  }
};

// ======================
// DELETE package
// ======================
exports.deletePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) return res.status(404).json({ message: "Package not found" });
    res.json({ message: "Package deleted ✅" });
  } catch (err) {
    next(err);
  }
};
