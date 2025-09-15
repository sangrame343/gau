import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import axios from "axios";
import Confetti from "react-confetti";
import { useWindowSize } from "@uidotdev/usehooks";
import { Player } from "@lottiefiles/react-lottie-player";
import loaderAnimation from "../../animations/cow-loader.json";
import cowImage from "../../assets/cow-login.jpg";
import "./DonateNow.css";

const ROTI_COST = 5;

const DonateNow = () => {
  const { user } = useSelector((state) => state.auth);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const { width, height } = useWindowSize();

  const [formData, setFormData] = useState({
    donor: user?.name || "",
    amount: "",
    rotis: "",
    message: "",
  });

  const [summary, setSummary] = useState({
    cause: "Support Cow Shelter (Gaushala)",
    totalAmount: 0,
    totalRotis: 0,
  });

  useEffect(() => {
    let amount = parseFloat(formData.amount) || 0;
    let rotis = parseInt(formData.rotis) || 0;

    if (!formData.amount && formData.rotis) {
      amount = rotis * ROTI_COST;
    } else if (formData.amount && !formData.rotis) {
      rotis = Math.floor(amount / ROTI_COST);
    }

    setSummary({
      cause: "Support Cow Shelter (Gaushala)",
      totalAmount: amount,
      totalRotis: rotis,
    });
  }, [formData.amount, formData.rotis]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "amount" && { rotis: "" }),
      ...(name === "rotis" && { amount: "" }),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("You must be logged in to donate.");
      return;
    }

    if (!summary.totalAmount || summary.totalAmount < 5) {
      toast.error("Minimum donation amount is ₹5.");
      return;
    }

    setIsLoading(true);

    try {
      await axios.post(
        "/api/donations",
        {
          donorName: formData.donorName,
          amount: summary.totalAmount,
          rotis: summary.totalRotis,
          message: formData.message,
          cause: summary.cause,
          userId: user._id,
        },
        { withCredentials: true }
      );

      toast.success("Donation successful!");
      setFormData({
        donorName: user?.name || "",
        amount: "",
        rotis: "",
        message: "",
      });
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000); // Hide confetti after 5 sec
    } catch (err) {
      toast.error("Failed to donate.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="donation-container"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {showConfetti && <Confetti width={width} height={height} />}

      {/* Left */}
      <motion.div
        className="donation-left"
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <h2 className="donation-title">Donate Roti for the Cows 🐄</h2>
        <motion.img
          src={cowImage}
          alt="Cow"
          className="donation-image"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
        />
        <p className="donation-description">
          Help us support our gaushala by donating roti for the cows. Each roti
          costs just ₹5. Your small contribution brings big comfort to these
          sacred animals.
        </p>
      </motion.div>

      {/* Right */}
      <motion.div
        className="donation-right"
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <h3 className="form-title">Make a Donation</h3>

        {isLoading ? (
          <div className="loader-wrapper">
            <Player
              autoplay
              loop
              src={loaderAnimation}
              style={{ height: "180px", width: "180px" }}
            />
            <p>Processing your donation...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="donation-form">
            <label>
              Your Name
              <input
                type="text"
                name="donor"
                value={formData.donor}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Custom Amount (₹)
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                min={5}
              />
            </label>

            <label>
              Message
              <input
                type="text"
                name="message"
                value={formData.message}
                onChange={handleChange}
              />
            </label>

            <div className="or-text">— OR —</div>

            <label>
              Number of Rotis (₹5 each)
              <input
                type="number"
                name="rotis"
                value={formData.rotis}
                onChange={handleChange}
                min={1}
              />
            </label>

            <motion.button
              type="submit"
              className="donate-button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Donate Now
            </motion.button>
          </form>
        )}

        <motion.div
          className="donation-summary"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h4>Donation Summary</h4>
          <p>Cause: {summary.cause}</p>
          <p>Total Amount: ₹{summary.totalAmount}</p>
          <p>Rotis Donated: {summary.totalRotis}</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default DonateNow;
