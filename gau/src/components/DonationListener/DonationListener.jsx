import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import "./DonationListener.css";
import socket from "../../socket";

const DonationListener = () => {
  const [donations, setDonations] = useState([]);

  const getRandomPosition = () => {
    const top = Math.floor(Math.random() * 70) + 10; // 10% to 80%
    const left = Math.floor(Math.random() * 80) + 10; // 10% to 90%
    return { top, left };
  };

  useEffect(() => {
    socket.on("newDonation", (data) => {
      const id = Date.now() + Math.random();
      const position = getRandomPosition();

      triggerConfetti();

      const chime = new Audio("/chime.mp3");
      chime.play().catch((err) => console.warn("Chime play error:", err));

      setDonations((prev) => [...prev, { ...data, id, position }]);

      setTimeout(() => {
        setDonations((prev) => prev.filter((d) => d.id !== id));
      }, 5000);
    });

    return () => socket.off("newDonation");
  }, []);

  const triggerConfetti = () => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
    });
  };

  const getBadgeColor = (amount) => {
    if (amount >= 5000) return "#ffd700"; // gold
    if (amount >= 500) return "#4caf50"; // green
    return "#e91e63"; // pink
  };

  return (
    <>
      {donations.map((donation) => {
        const isAnonymous = !donation.donor || donation.donor.trim() === "";
        return (
          <motion.div
            key={donation.id}
            className="popup-wrapper"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: "fixed",
              top: `${donation.position.top}%`,
              left: `${donation.position.left}%`,
              transform: "translate(-50%, -50%)",
              zIndex: 9999,
            }}
          >
            <div className="amount-popup">
              {/* Floating Hearts */}
              {[...Array(10)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 0 }}
                  animate={{ opacity: 1, y: -100 }}
                  transition={{ delay: 0.2 + i * 0.1, duration: 2 }}
                  style={{
                    position: "absolute",
                    left: `${Math.random() * 100}%`,
                    fontSize: `${Math.random() * 1.5 + 1}rem`,
                    color: "#ff4d6d",
                    zIndex: 0,
                  }}
                >
                  ❤️
                </motion.div>
              ))}

              {/* Anonymous Avatar */}
              {isAnonymous && <div className="anonymous-emoji">🙈</div>}

              {/* City if available */}
              {donation.city && (
                <div className="donation-city">🏙️ From {donation.city}</div>
              )}

              {/* Donation Amount */}
              <div
                className="donation-amount"
                style={{ backgroundColor: getBadgeColor(donation.amount) }}
              >
                ₹{donation.amount}
              </div>

              {/* Donor Name */}
              <div className="donor-name">
                {isAnonymous ? "Anonymous" : donation.donor}
              </div>
            </div>
          </motion.div>
        );
      })}
    </>
  );
};

export default DonationListener;
