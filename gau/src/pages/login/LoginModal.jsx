import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, registerUser } from "../../store/features/authSlice";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./LoginModal.css";
import cowImg from "../../assets/cow-login.jpg";

const LoginModal = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState("login");
  const [formData, setFormData] = useState({});
  const [loginSubmitted, setLoginSubmitted] = useState(false);
  const [registerSubmitted, setRegisterSubmitted] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);
  const firstLogin = useRef(true);

  useEffect(() => {
    if (user) {
      if (loginSubmitted) {
        toast.success("Login successful!");
        onClose();
        navigate("/dashboard");
        setLoginSubmitted(false);
      }

      if (registerSubmitted) {
        toast.success("Registered successfully!");
        onClose();
        navigate("/dashboard");
        setRegisterSubmitted(false);
      }

      firstLogin.current = false;
    }

    if (error) {
      toast.error(error);
    }
  }, [user, error, loginSubmitted, registerSubmitted, onClose, navigate]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginSubmitted(true);
    dispatch(loginUser(formData));
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setRegisterSubmitted(true);
    dispatch(registerUser(formData));
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-left">
          <img src={cowImg} alt="Cow" className="cow-img" />
          <h3>Support the Cause 🐄</h3>
        </div>

        <div className="modal-right">
          <button className="close-btn" onClick={onClose}>
            ×
          </button>

          <div className="tab-buttons">
            <button
              className={activeTab === "login" ? "active" : ""}
              onClick={() => setActiveTab("login")}
            >
              Login
            </button>
            <button
              className={activeTab === "register" ? "active" : ""}
              onClick={() => setActiveTab("register")}
            >
              Register
            </button>
          </div>

          <div className="form-section fade-in">
            {activeTab === "login" ? (
              <form onSubmit={handleLogin}>
                <h2>Welcome Back!</h2>
                <input
                  type="text"
                  name="identifier"
                  placeholder="Email or Mobile"
                  onChange={handleChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  onChange={handleChange}
                  required
                />
                <button type="submit" disabled={loading}>
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <h2>Create an Account</h2>
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  name="email"
                  placeholder="Email"
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  name="mobile"
                  placeholder="Mobile Number"
                  onChange={handleChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  onChange={handleChange}
                  required
                />
                <button type="submit" disabled={loading}>
                  {loading ? "Registering..." : "Register"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
