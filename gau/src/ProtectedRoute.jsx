import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!user) {
    // Not logged in
    return <Navigate to="/" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !user.isAdmin) {
    // Logged in but not admin
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
