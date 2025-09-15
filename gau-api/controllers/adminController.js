const Donation = require("../models/donation");
const mongoose = require("mongoose");

const getDonationStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const start6MonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const start30DaysAgo = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);

    // Aggregated Totals
    const allTime = await Donation.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const today = await Donation.aggregate([
      { $match: { createdAt: { $gte: startOfDay } } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    const thisMonth = await Donation.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    const uniqueDonors = await Donation.distinct("user");

    // Top donors
    const topDonors = await Donation.aggregate([
      {
        $group: {
          _id: "$donor",
          total: { $sum: "$amount" },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 5 },
    ]);

    // City-wise donations
    const cities = await Donation.aggregate([
      {
        $group: {
          _id: "$city",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 10 },
    ]);

    // Donations per day (last 30 days)
    const dailyTrend = await Donation.aggregate([
      { $match: { createdAt: { $gte: start30DaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Monthly donations (last 6 months)
    const monthlyTrend = await Donation.aggregate([
      { $match: { createdAt: { $gte: start6MonthsAgo } } },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json({
      totals: {
        allTime: allTime[0]?.total || 0,
        today: today[0]?.total || 0,
        thisMonth: thisMonth[0]?.total || 0,
      },
      count: {
        totalDonations: allTime[0]?.count || 0,
        uniqueDonors: uniqueDonors.length,
      },
      topDonors,
      cities,
      trends: {
        daily: dailyTrend,
        monthly: monthlyTrend,
      },
    });
  } catch (err) {
    console.error("❌ Admin stats error:", err);
    res.status(500).json({ message: "Failed to load stats" });
  }
};

module.exports = { getDonationStats };
