import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import ModuleList from "./features/modules/ModuleList";
import ModuleDetail from "./features/modules/ModuleDetail";
import ProgressTracker from "./features/progress/ProgressTracker";
import NotificationList from "./features/notifications/NotificationList";
import AdminDashboard from "./features/Dashboard/AdminDashboard";
import MentorDashboard from "./features/Dashboard/MentorDashboard";
import LearnerDashboard from "./features/Dashboard/LearnerDashboard";

const App = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <BrowserRouter>
      {user && <Navbar />}
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              {user?.role?.toLowerCase() === "admin" ? (
                <AdminDashboard />
              ) : user?.role?.toLowerCase() === "mentor" ? (
                <MentorDashboard />
              ) : (
                <LearnerDashboard />
              )}
            </ProtectedRoute>
          }
        />

        <Route
          path="/modules"
          element={
            <ProtectedRoute allowedRoles={["admin", "mentor", "learner"]}>
              <ModuleList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/modules/:id"
          element={
            <ProtectedRoute allowedRoles={["admin", "mentor", "learner"]}>
              <ModuleDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/progress"
          element={
            <ProtectedRoute allowedRoles={["learner"]}>
              <ProgressTracker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute allowedRoles={["admin", "mentor", "learner"]}>
              <NotificationList />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
