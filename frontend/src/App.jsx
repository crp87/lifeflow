import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import DonorDashboard from "./pages/dashboard/DonorDashboard";
import PatientDashboard from "./pages/dashboard/PatientDashboard";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />

        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <Navigate to="/dashboard/admin/dashboard" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/dashboard"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <AdminDashboard activeKey="dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/profile"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <AdminDashboard activeKey="profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/requests"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <AdminDashboard activeKey="requests" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/donation"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <AdminDashboard activeKey="donations" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/donor"
          element={
            <ProtectedRoute roles={["Donor"]}>
              <Navigate to="/dashboard/donor/dashboard" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/donor/dashboard"
          element={
            <ProtectedRoute roles={["Donor"]}>
              <DonorDashboard activeKey="dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/donor/profile"
          element={
            <ProtectedRoute roles={["Donor"]}>
              <DonorDashboard activeKey="profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/donor/requests"
          element={
            <ProtectedRoute roles={["Donor"]}>
              <DonorDashboard activeKey="requests" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/donor/donations"
          element={
            <ProtectedRoute roles={["Donor"]}>
              <DonorDashboard activeKey="donations" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/patient"
          element={
            <ProtectedRoute roles={["Patient"]}>
              <Navigate to="/dashboard/patient/dashboard" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/patient/dashboard"
          element={
            <ProtectedRoute roles={["Patient"]}>
              <PatientDashboard activeKey="dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/patient/profile"
          element={
            <ProtectedRoute roles={["Patient"]}>
              <PatientDashboard activeKey="profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/patient/requests"
          element={
            <ProtectedRoute roles={["Patient"]}>
              <PatientDashboard activeKey="requests" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/patient/donation"
          element={
            <ProtectedRoute roles={["Patient"]}>
              <PatientDashboard activeKey="donations" />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
