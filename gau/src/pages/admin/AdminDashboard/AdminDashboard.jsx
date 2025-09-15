import { useEffect, useState } from "react";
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
import "./AdminDashboard.css";
import { motion } from "framer-motion";
import Donation from "../../donation/Donation";
import DonationAnalytics from "../../../components/DonationAnalytics/DonationAnalytics";
import UserDashboard from "../../../components/UserDashboard/UserDashboard";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [userPage, setUserPage] = useState(1);
  const [donationPage, setDonationPage] = useState(1);
  const [activeSection, setActiveSection] = useState("dashboard");

  const itemsPerPage = 5;
  const [sortKey, setSortKey] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");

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

  const exportTableData = (data, filename) => {
    const headers = Object.keys(data[0]);
    const csv = [headers.join(",")].concat(
      data.map((row) =>
        headers.map((field) => JSON.stringify(row[field] || "")).join(",")
      )
    );
    const blob = new Blob([csv.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  const sortedDonations = [...donations].sort((a, b) => {
    if (sortKey === "amount") {
      return sortOrder === "asc" ? a.amount - b.amount : b.amount - a.amount;
    }
    if (sortKey === "date") {
      return sortOrder === "asc"
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt);
    }
    return 0;
  });

  const paginatedUsers = users.slice(
    (userPage - 1) * itemsPerPage,
    userPage * itemsPerPage
  );
  const paginatedDonations = sortedDonations.slice(
    (donationPage - 1) * itemsPerPage,
    donationPage * itemsPerPage
  );

  if (loading) return <p>Loading admin dashboard...</p>;

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <h2>Admin Panel</h2>
        <ul>
          <li
            className={activeSection === "dashboard" ? "active" : ""}
            onClick={() => setActiveSection("dashboard")}
          >
            Donation Dashboard
          </li>
          <li
            className={activeSection === "users" ? "active" : ""}
            onClick={() => setActiveSection("users")}
          >
            Users
          </li>
          <li
            className={activeSection === "analytics" ? "active" : ""}
            onClick={() => setActiveSection("analytics")}
          >
            Donation Analytics
          </li>
        </ul>
      </aside>

      {/* Main content */}
      <main className="admin-main">
        {/* Dashboard Section */}
        {activeSection === "dashboard" && <DonationAnalytics />}

        {/* Users Section */}
        {activeSection === "users" && <UserDashboard />}

        {/* Analytics Section */}
        {activeSection === "analytics" && (
          <motion.section
            className="admin-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <button
              onClick={() => exportTableData(donations, "donations.csv")}
              className="export-btn"
            >
              Export Donations CSV
            </button>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Amount</th>
                  <th>Message</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDonations.map((donation) => (
                  <tr key={donation._id}>
                    <td>{donation.donor}</td>
                    <td>₹{donation.amount}</td>
                    <td>{donation.message || "—"}</td>
                    <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button
                onClick={() => setDonationPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <span>Page {donationPage}</span>
              <button
                onClick={() =>
                  setDonationPage((p) =>
                    p * itemsPerPage < donations.length ? p + 1 : p
                  )
                }
              >
                Next
              </button>
            </div>
            <div className="donation-card" style={{ marginTop: "20px" }}>
              <Donation />
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
