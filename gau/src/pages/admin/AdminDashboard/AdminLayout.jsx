import { useState } from "react";
import "./AdminLayout.css";

const AdminLayout = ({ children }) => {
  const [activeSection, setActiveSection] = useState("dashboard");

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <h2>Admin Panel</h2>
        <nav>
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
        </nav>
      </aside>

      <main className="admin-main">{children(activeSection)}</main>
    </div>
  );
};

export default AdminLayout;
