import React, { useState } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// Layouts
import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import QuizForm from "./pages/QuizForm";
import QuizDetail from "./pages/QuizDetail";
import QuizAttempt from "./pages/QuizAttempt";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Unauthorized from "./pages/Unauthorized";
import AdminDashboard from "./pages/AdminDashboard";

// Toast Component
import Toast from "./components/Toast";

// Protected Route Components
import { ProtectedRoute, AdminRoute } from "./components/ProtectedRoute";

// Guest Route Component (prevents authenticated users from accessing login/register)
const GuestRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" />;
  }

  return <Outlet />;
};

function App() {
  const [toast, setToast] = useState(null);

  // Function to show toast notification
  const showToast = (message, type = "success", duration = 3000) => {
    console.log("showToast called with:", { message, type, duration });
    setToast({ message, type, duration });

    // Auto close after duration
    setTimeout(() => {
      setToast(null);
    }, duration);
  };

  // Debug: log toast state changes
  React.useEffect(() => {
    console.log("Toast state updated:", toast);
  }, [toast]);

  // Add event listener for test-toast events
  React.useEffect(() => {
    const handleTestToast = (event) => {
      console.log("Test toast event received:", event.detail);
      showToast(event.detail.message || "Test notification", "success", 5000);
    };

    const appRoot = document.getElementById("root");
    appRoot.addEventListener("test-toast", handleTestToast);

    return () => {
      appRoot.removeEventListener("test-toast", handleTestToast);
    };
  }, []);

  return (
    <>
      {toast && (
        <div
          className="fixed top-4 right-4 z-[9999]"
          style={{ pointerEvents: "none" }}
        >
          <Toast
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            onClose={() => setToast(null)}
          />
        </div>
      )}

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Auth routes (guest only) */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login showToast={showToast} />} />
            <Route
              path="/register"
              element={<Register showToast={showToast} />}
            />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>
        </Route>

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/profile"
              element={<Profile showToast={showToast} />}
            />
            <Route path="/quiz/:id" element={<QuizDetail />} />
            <Route path="/quiz/attempt/:id" element={<QuizAttempt />} />
          </Route>
        </Route>

        {/* Admin only routes */}
        <Route element={<AdminRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/create-quiz" element={<QuizForm />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
