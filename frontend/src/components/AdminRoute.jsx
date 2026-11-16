import { Navigate } from "react-router-dom";

/**
 * AdminRoute
 * Protects routes that should only be accessible by users with the "admin" role.
 * If the user is not logged in, they are redirected to /login.
 * If the user is logged in but is not an admin, they are redirected to /home.
 */
function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");

  if (!token || !userStr) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userStr);
    if (user.role !== "admin") {
      return <Navigate to="/home" replace />;
    }
  } catch (error) {
    // In case localStorage user is malformed
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default AdminRoute;
