import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import "./DonorTicker.css";
import socket from "../../socket";

const DonorTicker = () => {
  const [donors, setDonors] = useState([]);

  useEffect(() => {
    socket.on("newDonation", (data) => {
      setDonors((prev) => {
        const updated = [data, ...prev];
        return updated.slice(0, 10); // Keep only last 10
      });
    });

    return () => socket.off("newDonation");
  }, []);

  return (
    <div className="donor-ticker">
      <div className="ticker-track">
        {donors.map((d, index) => (
          <span className="donor" key={index}>
            ❤️ {d.donor || "Anonymous"} donated ₹{d.amount}
          </span>
        ))}
      </div>
    </div>
  );
};

export default DonorTicker;
