import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { motion } from "framer-motion";
import "./DonationAnalytics.css";
const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export default function DonationAnalytics() {
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [usersRes, donationsRes] = await Promise.all([
          axios.get("/api/auth/users", { withCredentials: true }),
          axios.get("/api/donations/admin/donations", {
            withCredentials: true,
          }),
        ]);
        setUsers(usersRes.data);
        setDonations(donationsRes.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to load admin data", err);
      }
    };
    fetchAdminData();
  }, []);

  const handleExportPDF = () => {
    const chart = document.getElementById("chart-section");
    html2canvas(chart).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();
      pdf.addImage(imgData, "PNG", 10, 10, 190, 100);
      pdf.save("analytics.pdf");
    });
  };

  const monthlyData = Array.from({ length: 12 }, (_, index) => {
    const monthDonations = donations.filter((d) => {
      const date = new Date(d.createdAt);
      return (
        date.getFullYear() === Number(selectedYear) && date.getMonth() === index
      );
    });
    return {
      month: new Date(0, index).toLocaleString("default", { month: "short" }),
      totalAmount: monthDonations.reduce((sum, d) => sum + d.amount, 0),
      count: monthDonations.length,
    };
  });

  const donorCounts = donations.reduce((acc, donation) => {
    const donor = donation.donor || "Anonymous";
    acc[donor] = (acc[donor] || 0) + 1;
    return acc;
  }, {});

  const donorData = Object.entries(donorCounts).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div>
      <motion.section
        className="admin-section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h2>Donation Dashboard</h2>
        <div className="chart-controls">
          <label>
            Select Year:
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {[
                ...new Set(
                  donations.map((d) => new Date(d.createdAt).getFullYear())
                ),
              ]
                .sort()
                .map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
            </select>
          </label>
          <button onClick={handleExportPDF}>Export Chart as PDF</button>
        </div>
        <div id="chart-section" className="analytics-section">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#8884d8" name="Donation Count" />
              <Bar dataKey="totalAmount" fill="#82ca9d" name="Total Amount" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <h3>Donation Analytics</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={donorData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {donorData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="totalAmount"
              stroke="#8884d8"
              name="Donation Amount"
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#82ca9d"
              name="Donation Count"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.section>
    </div>
  );
}
