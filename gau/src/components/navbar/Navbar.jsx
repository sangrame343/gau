import { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";
import LoginModal from "../../pages/login/LoginModal";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/features/authSlice";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const toggleSidebar = () => {
    setOpen(!open);
  };

  const closeSidebar = () => {
    setOpen(false);
  };

  const handleLogout = () => {
    closeSidebar();
    dispatch(logout());
  };

  const handleLoginClick = () => {
    closeSidebar(); // Close the sidebar first
    setShowModal(true); // Then open the login modal
  };

  return (
    <>
      <nav className="navbar">
        <div className="hamburger" onClick={toggleSidebar}>
          ☰
        </div>
      </nav>

      <div className={`sidebar ${open ? "open" : ""}`}>
        <div className="close" onClick={closeSidebar}>
          ×
        </div>
        <ul>
          <li>
            <Link to="/" onClick={closeSidebar}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/recent-donations" onClick={closeSidebar}>
              Recent Donations
            </Link>
          </li>
          <li>
            <Link to="/donate" onClick={closeSidebar}>
              Donate
            </Link>
          </li>
          {user && (
            <li>
              <Link to="/dashboard" onClick={closeSidebar}>
                Dashboard
              </Link>
            </li>
          )}
          {user && user.isAdmin === true && (
            <li>
              <Link to="/admin/dashboard" onClick={closeSidebar}>
                Admin Dashboard
              </Link>
            </li>
          )}
          {user && (
            <li>
              <button onClick={handleLogout} className="login-btn">
                Logout
              </button>
            </li>
          )}
          {!user && (
            <li>
              <button onClick={handleLoginClick} className="login-btn">
                Login
              </button>
            </li>
          )}
        </ul>
      </div>

      {open && <div className="overlay" onClick={closeSidebar}></div>}
      <LoginModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
};

export default Navbar;
