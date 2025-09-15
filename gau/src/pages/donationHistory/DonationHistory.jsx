import React, { useEffect, useState } from "react";
import axios from "axios";
import "./DonationHistory.css";

const DonationHistory = () => {
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const res = await axios.get("/api/donations/my-donations", {
          withCredentials: true,
        });
        setDonations(res.data);
        console.log("Fetched donations:", res.data);
      } catch (err) {
        console.error("Failed to fetch donation history", err);
      }
    };

    fetchDonations();
  }, []);

  useEffect(() => {
    console.log("DonationHistory page loaded");
  }, []);

  return (
    <div className="donation-history-container">
      <h2>Your Donation History</h2>
      {donations.length === 0 ? (
        <p>You haven’t donated yet.</p>
      ) : (
        <table className="donation-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount (₹)</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            {donations.map((donation) => (
              <tr key={donation._id}>
                <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                <td>₹{donation.amount}</td>
                <td>{donation.message || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DonationHistory;
