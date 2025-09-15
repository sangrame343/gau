import React, { useEffect } from "react";
import { useState } from "react";
import { motion } from "framer-motion";
import "./UserDashboard.css";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function UserDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 5;
  const [userPage, setUserPage] = useState(1);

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

        setLoading(false);
      } catch (err) {
        console.error("Failed to load admin data", err);
      }
    };
    fetchAdminData();
  }, []);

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

  const paginatedUsers = users.slice(
    (userPage - 1) * itemsPerPage,
    userPage * itemsPerPage
  );
  return (
    <div>
      <motion.section
        className="admin-section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h3>All Users</h3>
        <button
          onClick={() => exportTableData(users, "users.csv")}
          className="export-btn"
        >
          Export Users CSV
        </button>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Admin</th>
            </tr>
          </thead>
          <tbody>
            {paginatedUsers.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.mobile}</td>
                <td>{user.isAdmin ? "✅" : "❌"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pagination">
          <button onClick={() => setUserPage((p) => Math.max(1, p - 1))}>
            Prev
          </button>
          <span>Page {userPage}</span>
          <button
            onClick={() =>
              setUserPage((p) => (p * itemsPerPage < users.length ? p + 1 : p))
            }
          >
            Next
          </button>
        </div>
      </motion.section>
    </div>
  );
}
