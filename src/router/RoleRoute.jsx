import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function RoleRoute({ children, roles }) {
  const { user, loading } = useContext(AuthContext);

  // ⏳ attendre chargement user
  if (loading) return <p>Chargement...</p>;

  // 🔐 pas connecté
  if (!user) {
    return <Navigate to="/" />;
  }

  // 🚫 rôle non autorisé
  if (!roles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
}
