import { Navigate } from "react-router-dom";

/**
 * Protects routes that require login.
 * Redirects to /login if no JWT token is found.
 */
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    // 🚪 No token? Kick them to login.
    return <Navigate to="/login" replace />;
  }

  // ✅ Token exists — render the page.
  return children;
}
