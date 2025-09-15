import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/features/authSlice";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };
  console.log("user in dashboard", user);
  if (!user) return null;

  return (
    <div className="dashboard-container">
      <h1>Welcome, {user.name} 👋</h1>
      <p>Email: {user.email}</p>
      <p>Role: {user.isAdmin ? "Admin" : "User"}</p>
      <button onClick={handleLogout} className="logout-btn">
        Logout
      </button>
    </div>
  );
};

export default Dashboard;
