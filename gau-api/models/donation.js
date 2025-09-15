const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: String,
      default: "Anonymous",
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // Anonymous allowed
    },
    amount: {
      type: Number,
      required: true,
      min: [5, "Minimum donation amount is ₹5"],
    },
    rotis: {
      type: Number,
      default: 0,
    },
    cause: {
      type: String,
      default: "Support Cow Shelter (Gaushala)",
    },
    message: {
      type: String,
      trim: true,
    },
    paymentId: {
      type: String,
      unique: true,
      sparse: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

module.exports = mongoose.model("Donation", donationSchema);
