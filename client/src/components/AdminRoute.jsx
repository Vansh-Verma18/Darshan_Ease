import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/admin/login" />;
  }

  if (role !== "admin") {
    return <Navigate to="/access-denied" />;
  }

  return children;
}

export default AdminRoute;