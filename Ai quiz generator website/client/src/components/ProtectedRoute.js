import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Component for routes that require authentication
export const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};

// Component for routes that require admin access
export const AdminRoute = () => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  // First check if authenticated, then check if admin
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // If authenticated but not admin, redirect to unauthorized page
  if (!isAdmin()) {
    return <Navigate to="/unauthorized" />;
  }

  // If admin, allow access
  return <Outlet />;
};

// No default export needed, we're using named exports
