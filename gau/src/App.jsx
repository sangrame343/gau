import "./App.css";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home/Home";
import Navbar from "./components/navbar/Navbar";
import Donation from "./pages/donation/Donation";
import DonateNow from "./pages/donateNow/DonateNow";

import LoginModal from "./pages/login/LoginModal";
import { ToastContainer } from "react-toastify";
import ProtectedRoute from "./ProtectedRoute";
import Dashboard from "./pages/dashboard/Dashboard";
import DonationHistory from "./pages/donationHistory/DonationHistory";
import AdminDashboard from "./pages/admin/AdminDashboard/AdminDashboard";
import socket from "./socket";
import { useEffect } from "react";

function App() {
  useEffect(() => {
    socket.onAny((event, payload) => {
      console.log("📡 Received event:", event, payload);
    });
  }, []);
  return (
    <>
      <ToastContainer />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recent-donations" element={<Donation />} />
          <Route path="/donate" element={<DonateNow />} />
          <Route path="/login" element={<LoginModal />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/donation-history"
            element={
              <ProtectedRoute>
                <DonationHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
