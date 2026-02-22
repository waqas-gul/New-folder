import React from "react";
import { useAppSelector } from "../../hooks/useAppRedux";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const token = useAppSelector((s) => s.auth.token);

  console.log("🔒 [ProtectedRoute] Checking authentication status...");
  console.log("   - isAuthenticated:", isAuthenticated);
  console.log("   - token exists:", !!token);
  console.log("   - localStorage token:", !!localStorage.getItem("token"));

  if (!isAuthenticated) {
    console.log("❌ [ProtectedRoute] User not authenticated - redirecting to /login");
    return <Navigate to="/login" replace />;
  }

  console.log("✅ [ProtectedRoute] User authenticated - rendering protected component");
  return <>{children}</>;
};

export default ProtectedRoute;
