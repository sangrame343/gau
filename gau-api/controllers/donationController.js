const Donation = require("../models/donation");
const { getSocketIO } = require("../socket");
const geoip = require("geoip-lite"); // ✅ Add geolocation package

// @desc    Receive new donation
// @route   POST /api/donations
// @access  Public
const receiveDonation = async (req, res) => {
  try {
    const { amount, message, paymentId } = req.body;

    if (!amount || amount < 1) {
      return res.status(400).json({ message: "Amount must be at least ₹1" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized. No user found." });
    }

    const rotis = Math.floor(amount / 5);

    // ✅ Get IP and resolve location
    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;
    const geo = geoip.lookup(ip);
    const city = geo?.city || null;

    console.log("🌍 Donation from IP:", ip, "City:", city);

    const newDonation = await Donation.create({
      user: req.user._id,
      donor: req.user.name,
      amount,
      rotis,
      message,
      paymentId,
    });

    // ✅ Emit new donation event using shared Socket.IO
    const io = getSocketIO();
    io.emit("newDonation", {
      donor: newDonation.donor,
      amount: newDonation.amount,
      rotis: newDonation.rotis,
      message: newDonation.message,
      createdAt: newDonation.createdAt,
      city, // ✅ Include city if available
    });

    // ✅ Emit updated total
    const result = await Donation.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalAmount = result[0]?.total || 0;
    console.log("🔊 Emitting updateTotal to all clients:", totalAmount);
    io.emit("updateTotal", { totalAmount });

    res.status(201).json({ success: true, donation: newDonation });
  } catch (error) {
    console.error("Error receiving donation:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// (Optional) Get recent donations
const getRecentDonations = async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 }).limit(10);
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch donations" });
  }
};

const getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.status(200).json(donations);
  } catch (error) {
    console.error("Error fetching donations:", error);
    res.status(500).json({ message: "Failed to retrieve donations" });
  }
};

const getUserDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json(donations);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch donations", error: error.message });
  }
};

module.exports = {
  receiveDonation,
  getRecentDonations,
  getAllDonations,
  getUserDonations,
};
