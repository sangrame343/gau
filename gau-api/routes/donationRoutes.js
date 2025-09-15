const express = require("express");
const router = express.Router();
const {
  receiveDonation,
  getRecentDonations,
  getUserDonations,
  getAllDonations, // <-- import it
} = require("../controllers/donationController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { getDonationStats } = require("../controllers/adminController");

router.post("/", protect, receiveDonation);
router.get("/recent", protect, getRecentDonations);
router.get("/admin/donations", protect, adminOnly, getAllDonations);
router.get("/my-donations", protect, getUserDonations);
router.get("/admin/stats", protect, adminOnly, getDonationStats);

module.exports = router;
