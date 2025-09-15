import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import "./Donation.css";

const ITEMS_PER_PAGE = 6;

const Donation = () => {
  const [donations, setDonations] = useState([]);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/donations/recent");
        setDonations(res.data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch donations:", error);
        setLoading(false);
      }
    };
    fetchDonations();
  }, []);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  };

  return (
    <div className="recent-donations-container">
      <h2 className="recent-donations-title">Recent Donations</h2>

      <div className="donation-cards-wrapper">
        <AnimatePresence>
          {donations.slice(0, visibleCount).map((donation, index) => (
            <motion.div
              key={donation._id}
              className="donation-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <div className="donation-avatar">🐄</div>
              <h3 className="donation-donor">
                {donation.donor || "Anonymous"}
              </h3>
              <p className="donation-info">
                <strong>Amount:</strong> ₹{donation.amount}
              </p>
              <p className="donation-info">
                <strong>Rotis:</strong> {donation.rotis} 🫓
              </p>
              {donation.message && (
                <p className="donation-message">“{donation.message}”</p>
              )}
              <p className="donation-date">
                {formatDistanceToNow(new Date(donation.createdAt), {
                  addSuffix: true,
                })}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {loading && <p className="loading-text">Loading donations...</p>}

      {!loading && visibleCount < donations.length && (
        <div className="load-more-wrapper">
          <button className="load-more-btn" onClick={handleLoadMore}>
            Load More
          </button>
        </div>
      )}
    </div>
  );
};

export default Donation;
